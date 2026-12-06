/**
 * "My progress", saved only in this browser (localStorage). Nothing is sent
 * anywhere. Every read and write is wrapped, because storage can be blocked
 * or cleared (private windows, strict settings).
 */
export interface TopicProgress {
  /** Last visit, in milliseconds since 1970. */
  seen: number;
  /** Best quiz score. */
  quiz?: { correct: number; total: number };
  /** Numbers of the missions marked done. */
  missions?: number[];
}
export interface Progress {
  v: 1;
  topics: Record<string, TopicProgress>;
}

const KEY = 'veylora-progress';

export function loadProgress(): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '') as Progress;
    if (data && data.v === 1 && typeof data.topics === 'object') return data;
  } catch {}
  return { v: 1, topics: {} };
}

function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

export function updateTopic(key: string, change: (t: TopicProgress) => void) {
  const p = loadProgress();
  const t = (p.topics[key] ??= { seen: Date.now() });
  change(t);
  save(p);
  return t;
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
