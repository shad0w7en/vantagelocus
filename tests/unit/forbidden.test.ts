import { describe, expect, it } from 'vitest';
import { auditHtml, findForbiddenTerms, visibleText } from '../../src/lib/forbidden';

const page = (body: string, lang = 'en-IN') => `<html lang="${lang}"><body>${body}</body></html>`;

describe('forbidden terms', () => {
  it('finds shop, account and newsletter wording in visible text', () => {
    const html = page('<button>Buy now</button><a>Sign up</a><p>Join the newsletter</p>');
    expect(findForbiddenTerms(html)).toEqual(['buy now', 'sign up', 'newsletter']);
  });
  it('ignores scripts, styles, comments and attributes', () => {
    const html = page(
      '<script>var cart = 1</script><style>.login{}</style><!-- price --><div class="checkout" data-x="login">Films</div>',
    );
    expect(findForbiddenTerms(html)).toEqual([]);
  });
  it('matches whole words only', () => {
    expect(findForbiddenTerms(page('<p>A cartographer and a priced-out hotel</p>'))).toEqual([]);
    expect(findForbiddenTerms(page('<p>The price</p>'))).toEqual(['price']);
  });
  it('normalises whitespace and entities', () => {
    expect(visibleText('<p>Hello&nbsp;  <b>World</b></p>')).toBe(' hello world ');
  });
});

describe('page audit', () => {
  it('passes a clean page', () => {
    expect(
      auditHtml(page('<img src="a.jpg" alt="A frame"><p>Films</p>'), { strict: true }),
    ).toEqual([]);
  });
  it('reports a wrong language, missing alt text and forbidden words', () => {
    const problems = auditHtml(page('<img src="a.jpg"><p>Login</p>', 'en-US'), { strict: false });
    expect(problems).toEqual(
      expect.arrayContaining([
        'forbidden term "login"',
        'missing lang="en-IN"',
        expect.stringContaining('image without alt text'),
      ]),
    );
  });
  it('reports placeholders only in strict mode', () => {
    const html = page('<p>Placeholder film 1</p>');
    expect(auditHtml(html, { strict: false })).toEqual([]);
    expect(auditHtml(html, { strict: true })).toEqual(['placeholder text remains (strict build)']);
  });
  it.each([
    '<a href="tel:+919876543210">Call</a>',
    '<a href="https://wa.me/919876543210">WhatsApp</a>',
    '<a href="https://api.whatsapp.com/send?phone=919876543210">Chat</a>',
  ])('flags phone and WhatsApp links: %s', (link) => {
    expect(auditHtml(page(link), { strict: false })).toContain(
      'phone or WhatsApp link (the phone number is not published)',
    );
  });
  it.each(['+91 98765 43210', '+91-9876543210', '9876543210', '98765 43210'])(
    'flags a mobile number in visible text: %s',
    (num) => {
      expect(auditHtml(page(`<p>Call ${num}</p>`), { strict: false })).toContain(
        'a mobile phone number appears in the page text',
      );
    },
  );
  it('does not mistake other numbers for a phone number', () => {
    const html = page(
      '<p>Shot in 2026 at 1920 x 1080, 4K, order 12345678901234</p><a href="mailto:a@b.in">a@b.in</a>',
    );
    expect(auditHtml(html, { strict: false })).toEqual([]);
  });
  it('flags inline scripts but allows script files and structured data', () => {
    const bad = auditHtml(page('<script type="module">alert(1)</script>'), { strict: false });
    expect(bad.some((p) => p.includes('inline script'))).toBe(true);
    const ok = auditHtml(
      page('<script src="/a.js"></script><script type="application/ld+json">{"a":1}</script>'),
      { strict: false },
    );
    expect(ok).toEqual([]);
  });
});
