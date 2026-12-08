// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { reviewed, siteUpdated } from './src/data/reviewed.ts';

// The live address. SITE_URL can override it (for example for a staging copy).
const SITE_URL = process.env.SITE_URL || 'https://veyloralab.tech';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  // The search, progress and single-worksheet pages are not indexed, so they are left out of the sitemap.
  // Each topic page's <lastmod> is the date its branch was last reviewed (see src/data/reviewed.ts).
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/search/') && !page.includes('/progress/') && !/\/worksheets\/[^/]+\/[^/]+\/?$/.test(new URL(page).pathname),
      serialize(item) {
        const first = new URL(item.url).pathname.split('/')[1];
        // Pages that list the topics change whenever a branch is reviewed; the
        // about and legal pages get no date because they did not change.
        if (reviewed[first]) item.lastmod = reviewed[first];
        else if (['', 'simulations', 'whats-new', 'daily', 'why', 'worksheets'].includes(first)) item.lastmod = siteUpdated;
        return item;
      },
    }),
  ],
  build: { format: 'directory' },
});
