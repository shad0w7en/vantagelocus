import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio, luminance, parseTokens } from '../../src/lib/contrast';
import { THEMES } from '../../src/lib/theme';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

/** The custom properties declared in the block whose selector ends with [data-theme='<name>']. */
function themeTokens(name: string): Record<string, string> {
  const block = new RegExp(`\\[data-theme='${name}'\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';
  return parseTokens(block);
}

describe('contrast helpers', () => {
  it('matches known values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
    expect(luminance('#ffffff')).toBeCloseTo(1, 5);
  });
  it('rejects non-hex input', () => {
    expect(() => luminance('red')).toThrow(/#rrggbb/);
  });
  it('parses custom properties', () => {
    expect(parseTokens('--bg: #112233;\n--x: 4px; --Y-1:#abcdef;')).toEqual({
      bg: '#112233',
      'Y-1': '#abcdef',
    });
  });
});

it('night is also the theme used before any data-theme is set', () => {
  expect(css).toMatch(/:root,\s*:root\[data-theme='night'\]\s*\{/);
});

describe.each(THEMES)('%s theme tokens', (name) => {
  const t = themeTokens(name);
  // Text at 4.5:1 (WCAG 1.4.3); focus rings and link hover at 3:1 against every surface (1.4.11).
  const pairs: [string, string, number][] = [
    ['text', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['text', 'deep', 4.5],
    ['muted', 'bg', 4.5],
    ['muted', 'surface', 4.5],
    ['muted', 'deep', 4.5],
    ['on-accent', 'accent', 4.5],
    ['focus', 'bg', 3],
    ['focus', 'surface', 3],
    ['focus', 'deep', 3],
  ];
  it('defines every token', () => {
    for (const key of [
      'bg',
      'surface',
      'deep',
      'text',
      'muted',
      'accent',
      'on-accent',
      'focus',
      'rule',
    ]) {
      expect(t[key], `${name}: --${key}`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
  it.each(pairs)('%s on %s meets %s:1', (fg, bg, min) => {
    expect(contrastRatio(t[fg] ?? '', t[bg] ?? '')).toBeGreaterThanOrEqual(min);
  });
});
