// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.elarisbrowser.com',
  adapter: vercel({ isr: { expiration: 300, exposeErrBody: true } }),
  redirects: { '/alpha': '/' },
  integrations: [sitemap()],
  vite: {
    build: {
      assetsInlineLimit: (file) => file.endsWith('.js') ? false : undefined
    },
    plugins: [tailwindcss()]
  }
});
