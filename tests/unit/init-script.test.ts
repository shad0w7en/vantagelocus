import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { THEME_KEY, resolveTheme } from '../../src/lib/theme';

const script = readFileSync(new URL('../../public/init.js', import.meta.url), 'utf8');

function run(opts: { saved?: string | null; seenIntro?: boolean; storageThrows?: boolean }) {
  const attrs: Record<string, string> = {};
  const makeStore = (initial: Record<string, string>) => ({
    getItem: (k: string) => {
      if (opts.storageThrows) throw new Error('blocked');
      return initial[k] ?? null;
    },
    setItem: (k: string, v: string) => {
      if (opts.storageThrows) throw new Error('blocked');
      initial[k] = v;
    },
  });
  const local: Record<string, string> = opts.saved ? { [THEME_KEY]: opts.saved } : {};
  const session: Record<string, string> = opts.seenIntro ? { 'vl-intro': '1' } : {};
  const sandbox = {
    document: {
      documentElement: {
        setAttribute: (k: string, v: string) => {
          attrs[k] = v;
        },
      },
    },
    window: { localStorage: makeStore(local), sessionStorage: makeStore(session) },
  };
  runInNewContext(script, sandbox);
  return { attrs, session };
}

describe('public/init.js', () => {
  it.each([null, 'night', 'amber', 'mono', 'day', 'dark', 'light', 'junk', 'constructor'])(
    'chooses the same theme as resolveTheme for %s',
    (saved) => {
      expect(run({ saved }).attrs['data-theme']).toBe(resolveTheme(saved));
    },
  );
  it('marks the first visit of a session for the intro and records it', () => {
    const { attrs, session } = run({});
    expect(attrs['data-intro']).toBe('');
    expect(session['vl-intro']).toBe('1');
  });
  it('does not repeat the intro later in the same session', () => {
    expect('data-intro' in run({ seenIntro: true }).attrs).toBe(false);
  });
  it('still sets the default theme when storage is blocked', () => {
    const { attrs } = run({ storageThrows: true });
    expect(attrs['data-theme']).toBe('night');
    expect('data-intro' in attrs).toBe(false);
  });
});
