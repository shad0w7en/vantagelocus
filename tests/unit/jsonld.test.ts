import { describe, expect, it } from 'vitest';
import { jsonLdScript, personJsonLd, siteJsonLd } from '../../src/lib/jsonld';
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

  it('links the site, the profile page and the person by @id', () => {
    const site = siteJsonLd(SITE, 'A description.');
    expect(site['@context']).toBe('https://schema.org');
    const graph = site['@graph'] as Record<string, unknown>[];
    const byType = new Map(graph.map((node) => [node['@type'], node]));
    expect([...byType.keys()]).toEqual(['WebSite', 'ProfilePage', 'Person']);

    const website = byType.get('WebSite') ?? {};
    const profile = byType.get('ProfilePage') ?? {};
    const person = byType.get('Person') ?? {};
    expect(website['name']).toBe('Vantage Locus');
    expect(website['url']).toBe('https://vantagelocus.in/');
    expect(profile['description']).toBe('A description.');
    expect(profile['mainEntity']).toEqual({ '@id': person['@id'] });
    expect(profile['isPartOf']).toEqual({ '@id': website['@id'] });
    expect(website['publisher']).toEqual({ '@id': person['@id'] });
  });

  it('never carries a phone number anywhere in the graph', () => {
    expect(JSON.stringify(siteJsonLd(SITE, 'x'))).not.toMatch(/telephone|\+91|wa\.me/i);
  });

  it('escapes angle brackets so data cannot close the script tag', () => {
    const out = jsonLdScript({ name: '</script><b>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ name: '</script><b>' });
  });
});
