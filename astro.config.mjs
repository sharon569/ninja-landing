// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// Hybrid mode: by default pages are SSR (needed for /portal auth-protected routes).
// Existing static pages opt back into static via `export const prerender = true;`
// in their frontmatter — see src/pages/index.astro etc.
export default defineConfig({
  output: 'server',
  adapter: vercel({
    maxDuration: 60,
  }),
  site: 'https://www.samp.ninja',
  // 301s for case pages that were renamed (anonymized) or removed (not backed
  // by real work). Keep these forever — the old URLs may be indexed/linked.
  redirects: {
    '/work/ruth-coffee': { status: 301, destination: '/work/roastery-operations' },
    '/work/peteat': { status: 301, destination: '/work/ai-store-assistants' },
    '/work/fashion-roas': { status: 301, destination: '/work' },
    '/work/seo-services': { status: 301, destination: '/work' },
    '/work/plashi-restaurants': { status: 301, destination: '/work' },
    '/work/b2b-website': { status: 301, destination: '/work' },
    '/work/retail-empire': { status: 301, destination: '/work' },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/portal/') && !page.includes('/proposal/') && !page.includes('/brief/') && !page.includes('/thank-you'),
      i18n: { defaultLocale: 'he', locales: { he: 'he-IL' } },
      serialize(item) {
        const url = item.url;
        if (url === 'https://www.samp.ninja/') {
          item.changefreq = 'weekly';
          item.priority = 1.0;
        } else if (url.match(/\/services\/?$/) || url.match(/\/work\/?$/) || url.match(/\/contact\/?$/)) {
          item.changefreq = 'weekly';
          item.priority = 0.9;
        } else if (url.includes('/services/')) {
          item.changefreq = 'monthly';
          item.priority = 0.8;
        } else if (url.includes('/work/')) {
          item.changefreq = 'monthly';
          item.priority = 0.7;
        } else if (url.includes('/blog/')) {
          item.changefreq = 'monthly';
          item.priority = 0.6;
        } else {
          item.changefreq = 'monthly';
          item.priority = 0.5;
        }
        return item;
      },
    }),
  ],
});
