/**
 * When each branch's simulators, explanations, missions and quizzes were last
 * checked and updated. Shown as "Last reviewed" on every topic page, given to
 * search engines as dateModified, and used for <lastmod> in the sitemap.
 *
 * Update a branch's date whenever its topics are reviewed again, and add a
 * matching entry to src/pages/whats-new.astro.
 */
export const reviewed: Record<string, string> = {
  biology: '2026-12-06',
  chemistry: '2026-12-06',
  physics: '2026-12-06',
  astronomy: '2026-12-06',
  mathematics: '2026-12-06',
  'anatomy-physiology': '2026-12-07',
  zoology: '2026-12-07',
  botany: '2026-12-07',
  'earth-science': '2026-12-07',
  ecology: '2026-12-07',
};

/** The most recent review date across the whole site. */
export const siteUpdated = Object.values(reviewed).sort().at(-1)!;

/** 'YYYY-MM-DD' → '6 December 2026' */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}
