import terms from './forbidden-terms.json';

/** Words that must never appear as visible text: this is a portfolio, not a shop or an app. */
export const FORBIDDEN_TERMS: readonly string[] = terms;

export function visibleText(html: string): string {
  return html
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function findForbiddenTerms(html: string): string[] {
  const text = visibleText(html);
  return FORBIDDEN_TERMS.filter((term) => new RegExp(`(^|[^a-z])${term}([^a-z]|$)`).test(text));
}

/** Rules every built page must meet. Returns human-readable problems (empty when clean). */
export function auditHtml(html: string, opts: { strict: boolean }): string[] {
  const problems: string[] = [];
  for (const term of findForbiddenTerms(html)) problems.push(`forbidden term "${term}"`);
  if (!/<html[^>]*\slang="en-IN"/.test(html)) problems.push('missing lang="en-IN"');
  if (opts.strict && /placeholder/i.test(visibleText(html))) {
    problems.push('placeholder text remains (strict build)');
  }
  // The owner chose not to publish a phone number (7 Dec 2026).
  if (/href="(?:tel:|https:\/\/wa\.me\/|https:\/\/api\.whatsapp\.com\/)/i.test(html)) {
    problems.push('phone or WhatsApp link (the phone number is not published)');
  }
  if (/(?:\+91[\s-]?|\b)[6-9]\d{4}[\s-]?\d{5}\b/.test(visibleText(html))) {
    problems.push('a mobile phone number appears in the page text');
  }
  for (const img of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\salt=/.test(img[0])) problems.push(`image without alt text: ${img[0].slice(0, 80)}`);
  }
  // The Content-Security-Policy allows only script files from this site; inline code would be blocked.
  for (const m of html.matchAll(/<script\b([^>]*)>([^<]+)<\/script>/gi)) {
    const attrs = m[1] ?? '';
    if (!/\ssrc=/.test(attrs) && !/type="application\/ld\+json"/.test(attrs)) {
      problems.push('inline script (blocked by the Content-Security-Policy)');
    }
  }
  return problems;
}
