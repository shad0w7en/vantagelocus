import { FILMS_PER_PAGE, clampIndex, dotLabel, nearestIndex } from '../lib/slider';

const work = document.querySelector<HTMLElement>('[data-work]');
const slider = work?.querySelector<HTMLElement>('[data-slider]');
const viewport = slider?.querySelector<HTMLElement>('[data-viewport]');
const controls = slider?.querySelector<HTMLElement>('[data-controls]');
const prev = slider?.querySelector<HTMLButtonElement>('[data-prev]');
const next = slider?.querySelector<HTMLButtonElement>('[data-next]');
const dots = slider?.querySelector<HTMLElement>('[data-dots]');
const counter = slider?.querySelector<HTMLElement>('[data-counter]');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phone = window.matchMedia('(max-width: 39.99rem)');
/** Past this many steps, a "3 / 12" counter is clearer than a row of dots. */
const MAX_DOTS = 8;

if (work && slider && viewport && controls && prev && next && dots && counter) {
  const films = viewport.querySelectorAll('.page-grid > li').length;
  let targets: HTMLElement[] = [];
  let current = 0;

  /** Snap targets: whole pages on tablets and up, single films on phones. */
  const collectTargets = (): HTMLElement[] => {
    const selector = phone.matches ? '.page-grid > li' : '[data-page]';
    return [...viewport.querySelectorAll<HTMLElement>(selector)];
  };

  const perStep = (): number => {
    return phone.matches ? 1 : FILMS_PER_PAGE;
  };

  const go = (index: number): void => {
    const target = targets[clampIndex(index, targets.length)];
    if (!target) return;
    viewport.scrollTo({
      left: target.offsetLeft,
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  };

  const render = (): void => {
    prev.disabled = current === 0;
    next.disabled = current >= targets.length - 1;
    if (targets.length <= MAX_DOTS) {
      dots.querySelectorAll('button').forEach((dot, i) => {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      counter.textContent = '';
    } else {
      counter.textContent = `${String(current + 1)} / ${String(targets.length)}`;
    }
  };

  const build = (): void => {
    targets = collectTargets();
    // One page of films (or one film on a phone) needs no controls.
    controls.hidden = targets.length < 2;
    dots.replaceChildren();
    if (targets.length <= MAX_DOTS) {
      targets.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', dotLabel(i, perStep(), films));
        dot.addEventListener('click', () => {
          go(i);
        });
        dots.append(dot);
      });
    }
    current = nearestIndex(
      targets.map((t) => t.offsetLeft),
      viewport.scrollLeft,
    );
    render();
  };

  let frame = 0;
  viewport.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const index = nearestIndex(
          targets.map((t) => t.offsetLeft),
          viewport.scrollLeft,
        );
        if (index !== current) {
          current = index;
          render();
        }
      });
    },
    { passive: true },
  );
  prev.addEventListener('click', () => {
    go(current - 1);
  });
  next.addEventListener('click', () => {
    go(current + 1);
  });
  phone.addEventListener('change', build);
  window.addEventListener('resize', () => {
    // Keep the current page aligned when the window changes size.
    const target = targets[current];
    if (target) viewport.scrollLeft = target.offsetLeft;
  });

  slider.setAttribute('data-ready', '');
  build();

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
