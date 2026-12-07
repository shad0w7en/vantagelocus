import { FILMS_PER_PAGE, ROTATE_MS, dotLabel, loopIndex, nearestIndex } from '../lib/slider';

const work = document.querySelector<HTMLElement>('[data-work]');
const slider = work?.querySelector<HTMLElement>('[data-slider]');
const viewport = slider?.querySelector<HTMLElement>('[data-viewport]');
const controls = slider?.querySelector<HTMLElement>('[data-controls]');
const prev = slider?.querySelector<HTMLButtonElement>('[data-prev]');
const next = slider?.querySelector<HTMLButtonElement>('[data-next]');
const toggle = slider?.querySelector<HTMLButtonElement>('[data-toggle]');
const dots = slider?.querySelector<HTMLElement>('[data-dots]');
const counter = slider?.querySelector<HTMLElement>('[data-counter]');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phone = window.matchMedia('(max-width: 39.99rem)');
/** Past this many steps, a "3 / 12" counter is clearer than a row of dots. */
const MAX_DOTS = 8;
/** How long the scroll must be still before the loop checks whether it has landed on the copy. */
const SETTLE_MS = 150;

if (work && slider && viewport && controls && prev && next && toggle && dots && counter) {
  const clone = viewport.querySelector<HTMLElement>('[data-clone]');
  const films = viewport.querySelectorAll(
    '[data-page]:not([data-clone]) li:not([data-repeat])',
  ).length;
  let targets: HTMLElement[] = [];
  /** Real steps (pages, or films on a phone). The copy of the first step, if any, comes after them. */
  let realCount = 0;
  let current = 0;

  /** Snap targets: whole pages on tablets and up, single films on phones; the copy of the first one last. */
  const collectTargets = (): HTMLElement[] => {
    const real = phone.matches
      ? viewport.querySelectorAll<HTMLElement>(
          '[data-page]:not([data-clone]) li:not([data-repeat])',
        )
      : viewport.querySelectorAll<HTMLElement>('[data-page]:not([data-clone])');
    const copy = phone.matches ? clone?.querySelector<HTMLElement>('li') : clone;
    return copy ? [...real, copy] : [...real];
  };

  const perStep = (): number => {
    return phone.matches ? 1 : FILMS_PER_PAGE;
  };

  const where = (): number => {
    return nearestIndex(
      targets.map((t) => t.offsetLeft),
      viewport.scrollLeft,
    );
  };

  const scrollToIndex = (index: number, smooth: boolean): void => {
    const target = targets[index];
    if (!target) return;
    viewport.scrollTo({
      left: target.offsetLeft,
      behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto',
    });
  };

  const render = (): void => {
    const shown = loopIndex(current, realCount);
    if (realCount <= MAX_DOTS) {
      dots.querySelectorAll('button').forEach((dot, i) => {
        if (i === shown) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      counter.textContent = '';
    } else {
      counter.textContent = `${String(shown + 1)} / ${String(realCount)}`;
    }
  };

  /** Landed on the copy of the first step: jump, unseen, to the real one. */
  const settle = (): void => {
    if (realCount > 1 && where() === realCount) {
      scrollToIndex(0, false);
      current = 0;
      render();
    }
  };

  const go = (index: number): void => {
    if (realCount < 2) return;
    let from = where();
    // Mid-way onto the copy: move to the real first step before going on.
    if (from === realCount) {
      scrollToIndex(0, false);
      from = 0;
      index = index - realCount;
    }
    // Back from the first step: jump to the copy of it at the end, then slide back one.
    if (index < 0) {
      scrollToIndex(realCount, false);
      index = realCount - 1;
    }
    scrollToIndex(Math.min(index, realCount), true);
  };

  const build = (): void => {
    targets = collectTargets();
    realCount = clone ? targets.length - 1 : targets.length;
    // One page of films (or one film on a phone) needs no controls and does not move.
    controls.hidden = realCount < 2;
    dots.replaceChildren();
    if (realCount <= MAX_DOTS) {
      for (let i = 0; i < realCount; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', dotLabel(i, perStep(), films));
        dot.addEventListener('click', () => {
          go(i);
          schedule();
        });
        dots.append(dot);
      }
    }
    current = loopIndex(where(), realCount);
    scrollToIndex(current, false);
    render();
  };

  // --- Automatic rotation ---------------------------------------------------------------------
  // It moves every ROTATE_MS and stops while the visitor hovers, focuses or touches the films,
  // while a film is playing, while Work is off screen or the tab is hidden, and for good when the
  // visitor presses pause. With reduced motion it starts paused.
  let paused = reducedMotion.matches;
  let hovering = false;
  let focused = false;
  let touching = false;
  let onScreen = false;
  let timer = 0;

  const canRotate = (): boolean => {
    return (
      !paused &&
      !hovering &&
      !focused &&
      !touching &&
      onScreen &&
      !document.hidden &&
      realCount > 1 &&
      !document.querySelector('dialog[open]')
    );
  };

  /** Starts the wait for the next move afresh, so a move never follows straight after another. */
  function schedule(): void {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (canRotate()) go(where() + 1);
      schedule();
    }, ROTATE_MS);
  }

  const showPaused = (): void => {
    if (paused) slider.setAttribute('data-paused', '');
    else slider.removeAttribute('data-paused');
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  };

  toggle.addEventListener('click', () => {
    paused = !paused;
    showPaused();
    schedule();
  });
  slider.addEventListener('mouseenter', () => {
    hovering = true;
  });
  slider.addEventListener('mouseleave', () => {
    hovering = false;
    schedule();
  });
  slider.addEventListener('focusin', () => {
    focused = true;
  });
  slider.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && slider.contains(event.relatedTarget)) return;
    focused = false;
    schedule();
  });
  viewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') touching = true;
  });
  const release = (): void => {
    if (!touching) return;
    touching = false;
    schedule();
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        if (onScreen) schedule();
      },
      { threshold: 0.25 },
    ).observe(viewport);
  }

  // --- Scrolling, arrows, sizing ----------------------------------------------------------------
  let frame = 0;
  let settleTimer = 0;
  viewport.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const index = where();
        if (index !== current) {
          current = index;
          render();
        }
      });
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, SETTLE_MS);
    },
    { passive: true },
  );
  prev.addEventListener('click', () => {
    go(where() - 1);
    schedule();
  });
  next.addEventListener('click', () => {
    go(where() + 1);
    schedule();
  });
  phone.addEventListener('change', build);
  window.addEventListener('resize', () => {
    // Keep the current page aligned when the window changes size.
    scrollToIndex(loopIndex(current, realCount), false);
  });

  if (clone) clone.hidden = false;
  slider.setAttribute('data-ready', '');
  showPaused();
  build();
  schedule();

  // Reveal: only when Work starts below the fold, so a visitor never sees films disappear.
  const belowFold = viewport.getBoundingClientRect().top >= window.innerHeight;
  if (!reducedMotion.matches && belowFold && 'IntersectionObserver' in window) {
    work.setAttribute('data-reveal', 'armed');
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        work.setAttribute('data-reveal', 'shown');
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(viewport);
  }
}
