/**
 * The daily challenge in the browser: which day it is, the saved answers and
 * the streak. Answers are kept only in this browser (localStorage) and are
 * never sent anywhere.
 */
import type { DailyEntry } from '../data/daily';

export type { DailyEntry };

export interface DailyDay {
  /** Answered correctly */
  c: boolean;
  /** Topic "branch/topic" */
  k: string;
  /** The option picked */
  p: number;
}
export interface DailyStore {
  v: 1;
  days: Record<string, DailyDay>;
}

const KEY = 'veylora-daily';
const DAY = 86_400_000;

/** Calendar day as a whole number, from the visitor's own date (ignores clock changes). */
const dayIndex = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY);

/** Challenge number for a date: 1 on the start date. */
export function challengeNumber(start: string, date = new Date()): number {
  const [y, m, d] = start.split('-').map(Number);
  return Math.max(1, dayIndex(date.getFullYear(), date.getMonth(), date.getDate()) - dayIndex(y, m - 1, d) + 1);
}

/** Milliseconds until the next local midnight. */
export function msToMidnight(date = new Date()): number {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return next.getTime() - date.getTime();
}

export function loadDaily(): DailyStore {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '') as DailyStore;
    if (data && data.v === 1 && typeof data.days === 'object') return data;
  } catch {}
  return { v: 1, days: {} };
}

export function saveDay(n: number, day: DailyDay): DailyStore {
  const store = loadDaily();
  store.days[n] = day;
  // Keep about two years of history
  const keys = Object.keys(store.days).map(Number).sort((a, b) => a - b);
  for (const k of keys.slice(0, Math.max(0, keys.length - 730))) delete store.days[k];
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {}
  return store;
}

export interface DailyStats {
  /** Days in a row up to today (or up to yesterday, if today is not played yet). */
  current: number;
  best: number;
  played: number;
  correct: number;
  playedToday: boolean;
}

export function dailyStats(store: DailyStore, today: number): DailyStats {
  const has = (n: number) => !!store.days[n];
  let current = 0;
  for (let n = has(today) ? today : today - 1; has(n); n--) current++;
  const nums = Object.keys(store.days).map(Number).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  nums.forEach((n, i) => {
    run = i > 0 && nums[i - 1] === n - 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return {
    current,
    best,
    played: nums.length,
    correct: nums.filter((n) => store.days[n].c).length,
    playedToday: has(today),
  };
}

/** Fetch the challenge for challenge number n. */
export async function fetchChallenge(n: number, days: number, block: number): Promise<DailyEntry> {
  const i = (n - 1) % days;
  const res = await fetch(`/daily/data/${Math.floor(i / block)}.json`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const list = (await res.json()) as DailyEntry[];
  const entry = list[i % block];
  if (!entry) throw new Error('Missing challenge');
  return entry;
}

export const streakText = (days: number) => `${days} ${days === 1 ? 'day' : 'days'} in a row`;
