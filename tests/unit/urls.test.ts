import { describe, expect, it } from 'vitest';
import {
  isValidInstagramPostUrl,
  isValidSlug,
  isValidYoutubeId,
  mailtoHref,
  parseProjectHash,
  projectHash,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from '../../src/lib/urls';

describe('contact links', () => {
  it('builds mailto links and rejects bad addresses', () => {
    expect(mailtoHref('uttamyadav2403@gmail.com')).toBe('mailto:uttamyadav2403@gmail.com');
    expect(() => mailtoHref('not-an-email')).toThrow(/email/i);
  });
});

describe('YouTube', () => {
  const id = 'abcDEF12345';
  it('validates ids', () => {
    expect(isValidYoutubeId(id)).toBe(true);
    expect(isValidYoutubeId('short')).toBe(false);
    expect(isValidYoutubeId('has space 1')).toBe(false);
  });
  it('uses the privacy-friendly embed domain', () => {
    expect(youtubeEmbedUrl(id)).toMatch(
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcDEF12345\?/,
    );
  });
  it('adds autoplay only when asked', () => {
    expect(youtubeEmbedUrl(id)).not.toContain('autoplay');
    expect(youtubeEmbedUrl(id, { autoplay: true })).toContain('&autoplay=1');
  });
  it('builds watch and thumbnail urls', () => {
    expect(youtubeWatchUrl(id)).toBe('https://www.youtube.com/watch?v=abcDEF12345');
    expect(youtubeThumbnailUrl(id)).toBe('https://i.ytimg.com/vi/abcDEF12345/maxresdefault.jpg');
  });
  it('refuses to build urls from invalid ids', () => {
    expect(() => youtubeEmbedUrl('bad')).toThrow();
    expect(() => youtubeWatchUrl('bad')).toThrow();
    expect(() => youtubeThumbnailUrl('bad')).toThrow();
  });
});

describe('Instagram post urls', () => {
  it.each([
    'https://www.instagram.com/reel/C1a2B3c4D5e/',
    'https://www.instagram.com/p/C1a2B3c4D5e',
  ])('accepts %s', (url) => {
    expect(isValidInstagramPostUrl(url)).toBe(true);
  });
  it.each([
    'https://www.instagram.com/vantage_locus/',
    'http://www.instagram.com/reel/abc/',
    'https://instagram.evil.com/reel/abc/',
    'https://www.instagram.com/reel/abc/?utm=x',
  ])('rejects %s', (url) => {
    expect(isValidInstagramPostUrl(url)).toBe(false);
  });
});

describe('project hash routing', () => {
  it('round-trips a slug', () => {
    expect(projectHash('boxing-nationals')).toBe('#work/boxing-nationals');
    expect(parseProjectHash('#work/boxing-nationals')).toBe('boxing-nationals');
  });
  it('ignores other hashes and invalid slugs', () => {
    expect(parseProjectHash('')).toBeNull();
    expect(parseProjectHash('#contact')).toBeNull();
    expect(parseProjectHash('#work/Not A Slug')).toBeNull();
    expect(parseProjectHash('#work/')).toBeNull();
  });
  it('refuses to build a hash from an invalid slug', () => {
    expect(() => projectHash('Bad Slug')).toThrow(/slug/i);
  });
  it('validates slugs', () => {
    expect(isValidSlug('a-b-c')).toBe(true);
    expect(isValidSlug('-a')).toBe(false);
    expect(isValidSlug('a--b')).toBe(false);
  });
});
