import { describe, expect, it } from 'vitest';
import { jsonLdScript, personJsonLd } from '../../src/lib/jsonld';
import { SITE } from '../../src/lib/site';

describe('structured data', () => {
  const data = personJsonLd(SITE);
  it('uses only confirmed facts', () => {
    expect(data['@type']).toBe('Person');
    expect(data['name']).toBe('Uttam Yadav');
    expect(data['jobTitle']).toBe('Photographer & Filmmaker');
    expect(data).not.toHaveProperty('telephone');
    expect(data['email']).toBe('uttamyadav2403@gmail.com');
    expect(data['address']).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Delhi',
      addressCountry: 'IN',
    });
    expect(data['sameAs']).toEqual([SITE.instagram.url, SITE.youtube.url]);
  });
  it('escapes angle brackets so data cannot close the script tag', () => {
    const out = jsonLdScript({ name: '</script><b>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ name: '</script><b>' });
  });
});
