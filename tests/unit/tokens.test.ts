import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio, luminance, parseTokens } from '../../src/lib/contrast';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const [darkBlock = '', lightBlock = ''] = css.split(":root[data-theme='light']");
const themes = { dark: parseTokens(darkBlock), light: parseTokens(lightBlock) };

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

describe.each(['dark', 'light'] as const)('%s theme tokens', (name) => {
  const t = themes[name];
  const pairs: [string, string, number][] = [
    ['text', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['muted', 'bg', 4.5],
    ['muted', 'surface', 4.5],
    ['accent', 'bg', 4.5],
    ['accent', 'surface', 4.5],
    ['bg', 'accent', 4.5],
  ];
  it('defines every token', () => {
    for (const key of ['bg', 'surface', 'text', 'muted', 'accent', 'rule']) {
      expect(t[key], `${name}: --${key}`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
  it.each(pairs)('%s on %s meets %s:1', (fg, bg, min) => {
    expect(contrastRatio(t[fg] ?? '', t[bg] ?? '')).toBeGreaterThanOrEqual(min);
  });
});
