import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/lib/site';

const read = (p: string) => readFileSync(new URL(`../../public/${p}`, import.meta.url), 'utf8');

describe('public files', () => {
  it('robots.txt allows crawling and points at the sitemap', () => {
    const robots = read('robots.txt');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
  });
  it('sitemap.xml lists the home page', () => {
    expect(read('sitemap.xml')).toContain(`<loc>${SITE.url}/</loc>`);
  });
  it('ships the favicon, social image and init script', () => {
    for (const f of ['favicon.svg', 'og-image.png', 'init.js', '_headers']) {
      expect(existsSync(new URL(`../../public/${f}`, import.meta.url)), f).toBe(true);
    }
  });
});
