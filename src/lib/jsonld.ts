import type { Site } from './site';

const personId = (site: Site) => `${site.url}/#person`;
const websiteId = (site: Site) => `${site.url}/#website`;

/** Structured data for search engines. Uses only facts the owner confirmed. */
export function personJsonLd(site: Site): Record<string, unknown> {
  return {
    '@type': 'Person',
    '@id': personId(site),
    name: site.person,
    jobTitle: site.role,
    url: `${site.url}/`,
    email: site.email,
    // Delhi stays in the structured data, not the visible hero (owner's change, 7 Dec 2026).
    address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
    // From the About text: photography and cinematography, both his own work.
    knowsAbout: ['Photography', 'Filmmaking', 'Cinematography'],
    brand: { '@type': 'Brand', name: site.name, slogan: site.tagline },
    sameAs: [site.instagram.url, site.youtube.url],
  };
}

/**
 * The home page's graph: the site (Google reads its name from WebSite), the page (a ProfilePage,
 * Google's type for a page about one creator) and the person, linked by @id.
 */
export function siteJsonLd(site: Site, description: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId(site),
        name: site.name,
        url: `${site.url}/`,
        inLanguage: site.locale,
        publisher: { '@id': personId(site) },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${site.url}/#profile`,
        url: `${site.url}/`,
        name: `${site.person}, ${site.role}`,
        description,
        inLanguage: site.locale,
        isPartOf: { '@id': websiteId(site) },
        mainEntity: { '@id': personId(site) },
      },
      personJsonLd(site),
    ],
  };
}

/** JSON for a script block. Escapes `<` so the data can never close the tag. */
export function jsonLdScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
