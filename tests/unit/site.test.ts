import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/lib/site';
import { mailtoHref } from '../../src/lib/urls';

describe('confirmed brand facts', () => {
  it('keeps the contact details the owner confirmed', () => {
    expect(mailtoHref(SITE.email)).toBe('mailto:uttamyadav2403@gmail.com');
    expect(SITE.instagram.handle).toBe('vantage_locus');
  });
  it('does not publish a phone number (owner decision, 7 Dec 2026)', () => {
    expect(SITE).not.toHaveProperty('phone');
    expect(JSON.stringify(SITE)).not.toMatch(/\+91|\d{10}/);
  });
  it('uses the agreed wording', () => {
    expect(SITE.tagline).toBe('Your Story, Our Lens.');
    expect(SITE.role).toBe('Photographer & Filmmaker');
    expect(SITE.baseLine).toBe('Available pan-India.');
    expect(SITE.instagram.url).toBe(`https://www.instagram.com/${SITE.instagram.handle}/`);
    expect(SITE.locale).toBe('en-IN');
  });
});
