/** The four colour themes from docs/DESIGN_PLAN_V3.md. Night is the default. */
export const THEMES = ['night', 'amber', 'mono', 'day'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  night: 'Night',
  amber: 'Night amber',
  mono: 'Night mono',
  day: 'Day',
};

export const THEME_KEY = 'vl-theme';
export const DEFAULT_THEME: Theme = 'night';

/** Choices saved by design v1 and v2 map to their closest v3 theme, so returning visitors keep a dark or light page. */
const LEGACY = new Map<string, Theme>([
  ['dark', 'night'],
  ['light', 'day'],
]);

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value);
}

/** Only an explicit saved choice changes the theme; the visitor's OS setting does not. */
export function resolveTheme(stored: string | null | undefined): Theme {
  if (isTheme(stored)) return stored;
  return LEGACY.get(stored ?? '') ?? DEFAULT_THEME;
}
