import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Cambia "site" quando colleghi il dominio definitivo su Cloudflare Pages
export default defineConfig({
  site: 'https://oceano-nella-goccia.pages.dev',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
