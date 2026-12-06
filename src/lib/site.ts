/**
 * Single source of truth for brand and contact facts.
 * Every value here was confirmed by the owner. Do not add invented details.
 * The phone number is deliberately not published (owner's decision, 7 Dec 2026): enquiries come
 * through the form, email and Instagram.
 */
export const SITE = {
  name: 'Vantage Locus',
  person: 'Uttam Yadav',
  role: 'Cinematographer',
  tagline: 'Your Story, Our Lens.',
  baseLine: 'Based in Delhi, shooting across India.',
  url: 'https://vantagelocus.in',
  locale: 'en-IN',
  email: 'uttamyadav2403@gmail.com',
  instagram: { handle: 'vantage_locus', url: 'https://www.instagram.com/vantage_locus/' },
  youtube: { url: 'https://www.youtube.com/@uttamyadav-np6cl' },
} as const;

export type Site = typeof SITE;

/** Enquiry form. Posts to the Vercel Function in api/enquiry.ts, which emails the owner. */
export const ENQUIRY = {
  formName: 'enquiry',
  action: '/api/enquiry',
  thanksPath: '/thanks/',
  errorPath: '/enquiry-error/',
} as const;
