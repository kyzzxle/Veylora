/**
 * Every topic's quiz, keyed by "branch/topic", in the same order the topic
 * page shows (see quiz-order.ts). Used at build time by the daily challenge
 * and the worksheet pages, so they never need a list kept by hand: the quiz is
 * found from the topic page's own import.
 */
import type { QuizQuestion } from './quiz-types';
import { balanceAnswers } from './quiz-order';
import { liveTopics } from './branches';

const pages = import.meta.glob('../pages/*/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const modules = import.meta.glob('./quizzes/*.ts', { eager: true }) as Record<string, Record<string, unknown>>;

export const quizzes: Record<string, QuizQuestion[]> = {};

for (const src of Object.values(pages)) {
  const branch = /\bbranch="([^"]+)"/.exec(src)?.[1];
  const topic = /\btopic="([^"]+)"/.exec(src)?.[1];
  const quizName = /\bquiz=\{(\w+)\}/.exec(src)?.[1];
  if (!branch || !topic || !quizName) continue;
  const file = new RegExp(`import \\{[^}]*\\b${quizName}\\b[^}]*\\} from '\\.\\./\\.\\./data/quizzes/([\\w-]+)'`).exec(src)?.[1];
  const questions = file ? modules[`./quizzes/${file}.ts`]?.[quizName] : undefined;
  if (Array.isArray(questions)) {
    const key = `${branch}/${topic}`;
    quizzes[key] = balanceAnswers(questions as QuizQuestion[], key);
  }
}

const missing = liveTopics.filter((t) => !quizzes[`${t.branch.slug}/${t.topic.slug}`]);
if (missing.length) {
  throw new Error(`No quiz found for: ${missing.map((t) => `${t.branch.slug}/${t.topic.slug}`).join(', ')}`);
}
