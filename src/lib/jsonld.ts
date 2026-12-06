import type { Site } from './site';

/** Structured data for search engines. Uses only facts the owner confirmed. */
export function personJsonLd(site: Site): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.person,
    jobTitle: site.role,
    url: site.url,
    email: site.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
    brand: { '@type': 'Brand', name: site.name, slogan: site.tagline },
    sameAs: [site.instagram.url, site.youtube.url],
  };
}

/** JSON for a script block. Escapes `<` so the data can never close the tag. */
export function jsonLdScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
