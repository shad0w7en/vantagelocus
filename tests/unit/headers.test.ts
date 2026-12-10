import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}
interface VercelConfig {
  buildCommand: string;
  outputDirectory: string;
  headers: HeaderRule[];
  redirects: {
    source: string;
    has?: { type: string; value: string }[];
    destination: string;
    permanent: boolean;
  }[];
}

const config = JSON.parse(
  readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'),
) as VercelConfig;

const rule = (source: string) => {
  const found = config.headers.find((r) => r.source === source);
  return new Map((found?.headers ?? []).map((h) => [h.key.toLowerCase(), h.value] as const));
};
const all = rule('/(.*)');
const csp = all.get('content-security-policy') ?? '';

describe('Vercel config', () => {
  it('builds with the checked build and publishes dist', () => {
    expect(config.buildCommand).toBe('npm run build');
    expect(config.outputDirectory).toBe('dist');
  });
});

describe('security headers (every path)', () => {
  it.each([
    'x-content-type-options',
    'referrer-policy',
    'permissions-policy',
    'cross-origin-opener-policy',
    'strict-transport-security',
    'content-security-policy',
  ])('sets %s', (name) => {
    expect(all.get(name)).toBeTruthy();
  });
  it('locks the CSP down to what the site uses', () => {
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain('frame-src https://www.youtube-nocookie.com');
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    // The enquiry form posts to this site's own /api/enquiry, nowhere else.
    expect(csp).toContain("form-action 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
  });
  it('caches hashed build assets for a year', () => {
    expect(rule('/_astro/(.*)').get('cache-control')).toBe('public, max-age=31536000, immutable');
  });
});

describe('one host for search engines', () => {
  it('permanently redirects www to the bare domain, keeping the path', () => {
    const www = config.redirects.find((r) => r.has?.some((h) => h.value === 'www.vantagelocus.in'));
    expect(www).toEqual({
      source: '/:path*',
      has: [{ type: 'host', value: 'www.vantagelocus.in' }],
      destination: 'https://vantagelocus.in/:path*',
      permanent: true,
    });
  });
});
