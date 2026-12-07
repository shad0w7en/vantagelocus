import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THEME,
  THEMES,
  THEME_KEY,
  THEME_LABELS,
  isTheme,
  resolveTheme,
} from '../../src/lib/theme';

describe('theme logic', () => {
  it('offers four themes, Night first and by default', () => {
    expect(THEMES).toEqual(['night', 'amber', 'mono', 'day']);
    expect(DEFAULT_THEME).toBe('night');
    expect(resolveTheme(null)).toBe('night');
    expect(resolveTheme(undefined)).toBe('night');
  });
  it('honours a saved choice and ignores anything else', () => {
    for (const t of THEMES) expect(resolveTheme(t)).toBe(t);
    expect(resolveTheme('purple')).toBe('night');
    expect(resolveTheme('')).toBe('night');
    expect(resolveTheme('constructor')).toBe('night');
  });
  it('maps choices saved by the earlier two-theme site', () => {
    expect(resolveTheme('dark')).toBe('night');
    expect(resolveTheme('light')).toBe('day');
  });
  it('recognises valid themes', () => {
    expect(isTheme('day')).toBe(true);
    expect(isTheme('Day')).toBe(false);
    expect(isTheme('dark')).toBe(false);
    expect(isTheme(1)).toBe(false);
  });
  it('labels every theme', () => {
    for (const t of THEMES) expect(THEME_LABELS[t].length).toBeGreaterThan(2);
  });
  it('uses a stable storage key', () => {
    expect(THEME_KEY).toBe('vl-theme');
  });
});
