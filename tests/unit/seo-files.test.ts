import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/lib/site';
import { findForbiddenTerms } from '../../src/lib/forbidden';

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
  it('llms.txt describes the site with confirmed facts and no phone number', () => {
    const llms = read('llms.txt');
    expect(llms.startsWith(`# ${SITE.name}\n`)).toBe(true);
    expect(llms).toContain(SITE.person);
    expect(llms).toContain(`${SITE.url}/`);
    expect(llms).toContain(SITE.email);
    expect(llms).toContain(SITE.instagram.url);
    expect(llms).not.toMatch(/(?:\+91[\s-]?|\b)[6-9]\d{4}[\s-]?\d{5}\b|wa\.me|whatsapp/i);
    expect(findForbiddenTerms(llms)).toEqual([]);
  });
  it('ships the favicon, social image and init script', () => {
    for (const f of ['favicon.svg', 'og-image.png', 'init.js']) {
      expect(existsSync(new URL(`../../public/${f}`, import.meta.url)), f).toBe(true);
    }
  });
});
