import { THEME_KEY, isTheme, nextTheme, resolveTheme, type Theme } from '../lib/theme';

const button = document.querySelector<HTMLButtonElement>('#theme-toggle');
const root = document.documentElement;

function current(): Theme {
  const value = root.getAttribute('data-theme');
  return isTheme(value) ? value : resolveTheme(null);
}

function sync(theme: Theme): void {
  if (!button) return;
  button.setAttribute('aria-pressed', String(theme === 'light'));
}

sync(current());

button?.addEventListener('click', () => {
  const theme = nextTheme(current());
  root.setAttribute('data-theme', theme);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
  sync(theme);
});
