/**
 * The daily challenge: one question a day, each day from a different
 * simulator. The schedule is worked out here at build time and published as
 * small JSON files (src/pages/daily/data/[block].json.ts), DAILY_BLOCK days per
 * file, so a visitor downloads only the few days around today.
 *
 * Day 1 is DAILY_START. The browser counts days by its own calendar date, so a
 * new challenge appears at local midnight wherever the visitor lives.
 *
 * Order: topics take turns so that branches are spread evenly (biology is not
 * followed by more biology). Each topic's first turn uses its best "predict
 * it" question; later rounds use its other questions.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { liveTopics } from './branches';
import { quizzes } from './quiz-index';
import type { QuizQuestion } from './quiz-types';

export const DAILY_START = '2026-12-08';
export const DAILY_BLOCK = 28;

export interface DailyEntry {
  /** "branch/topic" */
  k: string;
  /** Topic title */
  t: string;
  /** Branch short name */
  b: string;
  /** Branch hue */
  h: number;
  q: string;
  o: string[];
  a: number;
  e: string;
  /** Whether light and dark preview pictures exist for the topic */
  p: boolean;
}

// Deterministic shuffle, so every build gives the same order
function shuffle<T>(items: T[], salt: string): T[] {
  let seed = [...salt].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Spread each branch's topics evenly through the order
const byBranch = new Map<string, typeof liveTopics>();
for (const t of liveTopics) byBranch.set(t.branch.slug, [...(byBranch.get(t.branch.slug) ?? []), t]);
const branchOrder = shuffle([...byBranch.keys()], 'daily-branches');
const order = branchOrder
  .flatMap((b, bi) => {
    const list = shuffle(byBranch.get(b)!, `daily-${b}`);
    return list.map((ref, i) => ({ ref, pos: (i + 0.5) / list.length, bi }));
  })
  .sort((x, y) => x.pos - y.pos || x.bi - y.bi)
  .map((x) => x.ref);

// "Predict it" questions first, easier before harder
const PREDICT = /^(if |when |what happens|what would|what will|which .*\b(first|faster|slower|more|less|higher|lower|larger|smaller|bigger)\b|predict|imagine|suppose|you |a student|two )/i;
const LEVEL = { Basic: 0, Intermediate: 1, Advanced: 3 } as const;
const rank = (q: QuizQuestion) => LEVEL[q.difficulty] + (PREDICT.test(q.question.trim()) ? 0 : 1.5) + (q.question.length > 260 ? 1 : 0);
const ranked = new Map(
  order.map(({ branch, topic }) => {
    const key = `${branch.slug}/${topic.slug}`;
    const qs = quizzes[key].map((q, i) => ({ q, i, r: rank(q) })).sort((x, y) => x.r - y.r || x.i - y.i);
    return [key, qs.map((x) => x.q)];
  }),
);

const rounds = Math.min(...[...ranked.values()].map((qs) => qs.length));
/** Days before the schedule starts again from the beginning. */
export const DAILY_DAYS = order.length * rounds;
export const DAILY_BLOCKS = Math.ceil(DAILY_DAYS / DAILY_BLOCK);

const hasPreview = (key: string) =>
  ['light', 'dark'].every((m) => existsSync(join(process.cwd(), 'public', 'previews', `${key}-${m}.webp`)));

/** The challenge for day index i (0 = DAILY_START). */
export function dailyEntry(i: number): DailyEntry {
  const day = ((i % DAILY_DAYS) + DAILY_DAYS) % DAILY_DAYS;
  const { branch, topic } = order[day % order.length];
  const key = `${branch.slug}/${topic.slug}`;
  const round = Math.floor(day / order.length);
  const q = ranked.get(key)![round];
  return { k: key, t: topic.title, b: branch.shortName, h: branch.hue, q: q.question, o: q.options, a: q.answer, e: q.explanation, p: hasPreview(key) };
}

export function dailyBlock(block: number): DailyEntry[] {
  const first = block * DAILY_BLOCK;
  return Array.from({ length: Math.min(DAILY_BLOCK, DAILY_DAYS - first) }, (_, j) => dailyEntry(first + j));
}
