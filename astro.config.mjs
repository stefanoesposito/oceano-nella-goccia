import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Cambia "site" quando colleghi il dominio definitivo su Cloudflare
export default defineConfig({
  site: 'https://oceano-nella-goccia.stexpo.workers.dev',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
