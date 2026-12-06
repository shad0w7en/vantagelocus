import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, THEME_KEY, isTheme, nextTheme, resolveTheme } from '../../src/lib/theme';

describe('theme logic', () => {
  it('is dark by default', () => {
    expect(DEFAULT_THEME).toBe('dark');
    expect(resolveTheme(null)).toBe('dark');
    expect(resolveTheme(undefined)).toBe('dark');
  });
  it('honours a saved choice and ignores anything else', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
    expect(resolveTheme('purple')).toBe('dark');
    expect(resolveTheme('')).toBe('dark');
  });
  it('toggles between the two themes', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
  it('recognises valid themes', () => {
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('light')).toBe(true);
    expect(isTheme('Dark')).toBe(false);
    expect(isTheme(1)).toBe(false);
  });
  it('uses a stable storage key', () => {
    expect(THEME_KEY).toBe('vl-theme');
  });
});
