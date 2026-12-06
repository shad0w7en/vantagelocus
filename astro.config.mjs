import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://vantagelocus.in',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    // Keep CSS in external files so the Content-Security-Policy needs no 'unsafe-inline' for styles.
    inlineStylesheets: 'never',
  },
  vite: {
    // Never inline scripts: the Content-Security-Policy allows only script files from this site.
    build: { assetsInlineLimit: 0 },
  },
  devToolbar: { enabled: false },
});
