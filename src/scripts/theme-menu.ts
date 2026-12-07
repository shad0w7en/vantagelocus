import { THEME_KEY, isTheme, resolveTheme, type Theme } from '../lib/theme';

const root = document.documentElement;
const wrapper = document.querySelector<HTMLElement>('#theme');
const button = document.querySelector<HTMLButtonElement>('#theme-button');
const menu = document.querySelector<HTMLElement>('#theme-menu');
const choices = [...document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]')];
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

function current(): Theme {
  const value = root.getAttribute('data-theme');
  return isTheme(value) ? value : resolveTheme(null);
}

function sync(theme: Theme): void {
  for (const choice of choices) {
    choice.setAttribute('aria-pressed', String(choice.dataset['themeChoice'] === theme));
  }
  // The browser bar on phones follows the page colour.
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  if (themeColor && bg) themeColor.content = bg;
}

function apply(theme: Theme): void {
  root.setAttribute('data-theme', theme);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
  sync(theme);
}

if (wrapper && button && menu) {
  wrapper.hidden = false;
  sync(current());
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const theme = choice.dataset['themeChoice'];
      if (!isTheme(theme)) return;
      apply(theme);
      menu.hidePopover();
      button.focus();
    });
  }
  // Opening the menu moves focus to the current theme, so keyboard users start inside the list.
  menu.addEventListener('toggle', (event) => {
    if (event.newState !== 'open') return;
    choices.find((c) => c.getAttribute('aria-pressed') === 'true')?.focus();
  });
}
