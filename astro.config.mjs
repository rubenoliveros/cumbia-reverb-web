import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://cumbiareverb.com',
  output: 'static',
  outDir: './dist',
  trailingSlash: 'always',
  build: {
    assets: 'assets',
    inlineStylesheets: 'never'
  },
  vite: {
    build: {
      assetsInlineLimit: 0
    }
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/press/') && !page.endsWith('/404/')
    })
  ],
  server: {
    port: 3000,
    host: false
  }
});
