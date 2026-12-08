import {
  lastRowFit,
  matchingCount,
  statusText,
  stepIndex,
  visiblePhotos,
  withinRows,
} from '../lib/photos';

const section = document.querySelector<HTMLElement>('[data-photos]');
const grid = section?.querySelector<HTMLElement>('[data-grid]');
const filters = section?.querySelector<HTMLElement>('[data-filters]');
const more = section?.querySelector<HTMLButtonElement>('[data-more]');
const status = section?.querySelector<HTMLElement>('[data-status]');

const viewer = document.querySelector<HTMLDialogElement>('#viewer');
const viewerImg = viewer?.querySelector<HTMLImageElement>('[data-image]');
const viewerCaption = viewer?.querySelector<HTMLElement>('[data-caption]');
const viewerCount = viewer?.querySelector<HTMLElement>('[data-count]');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (section && grid && more && status) {
  const items = [...grid.querySelectorAll<HTMLLIElement>(':scope > li')];
  const categories = items.map((li) => li.dataset['category'] ?? '');
  const step = Number(grid.dataset['rows']) || 2;
  let filter = 'All';
  let rows = step;

  // --- Category buttons and "Show more" -------------------------------------------------------
  // Shows whole rows only: lay out every matching photo, measure where the rows fall, then hide
  // everything below the first `rows` rows. How many photos that is depends on the screen width.
  // With every photo shown, the last row takes the height of the row above, or stretches across
  // the width when it is nearly full, so it lines up with the rows above.
  const fitLastRow = (visible: HTMLLIElement[]): void => {
    const tops = [...new Set(visible.map((li) => li.offsetTop))].sort((a, b) => a - b);
    if (tops.length < 2) return;
    const last = visible.filter((li) => li.offsetTop === tops.at(-1));
    const above = visible.find((li) => li.offsetTop === tops.at(-2));
    if (!above) return;
    const height = above.getBoundingClientRect().height;
    const ratios = last.map((li) => {
      const box = li.getBoundingClientRect();
      return box.width / box.height;
    });
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    if (lastRowFit(ratios, height, gap, grid.clientWidth) === 'stretch') {
      grid.setAttribute('data-cut', '');
      return;
    }
    grid.style.setProperty('--last-height', `${String(height)}px`);
    last.forEach((li) => {
      li.setAttribute('data-last', '');
    });
  };

  const apply = (announce: boolean): void => {
    const matches = visiblePhotos(categories, filter, Infinity);
    grid.removeAttribute('data-cut');
    grid.style.removeProperty('--last-height');
    items.forEach((li) => {
      li.removeAttribute('data-last');
    });
    items.forEach((li, i) => {
      li.hidden = !matches[i];
    });
    const shown = withinRows(
      items.map((li, i) => (matches[i] ? li.offsetTop : null)),
      rows,
    );
    items.forEach((li, i) => {
      li.hidden = !shown[i];
    });
    const total = matchingCount(categories, filter);
    const count = shown.filter(Boolean).length;
    grid.toggleAttribute('data-cut', count < total);
    if (count >= total) fitLastRow(items.filter((li) => !li.hidden));
    more.hidden = count >= total;
    if (announce) status.textContent = statusText(count, total, filter);
  };

  filters?.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      filter = button.dataset['filter'] ?? 'All';
      rows = step;
      filters.querySelectorAll('[data-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === button));
      });
      apply(true);
    });
  });
  more.addEventListener('click', () => {
    const before = items.filter((li) => !li.hidden).length;
    rows += step;
    apply(true);
    // Move focus to the first new photo, so keyboard users carry on where the list grew.
    const visible = items.filter((li) => !li.hidden);
    visible[before]?.querySelector<HTMLElement>('a')?.focus();
  });
  // Rows hold more or fewer photos as the width changes, so measure again after a resize.
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      apply(false);
    }, 150);
  });
  if (filters) filters.hidden = false;
  apply(false);

  // --- Viewer -----------------------------------------------------------------------------------
  if (viewer && viewerImg && viewerCaption && viewerCount) {
    let list: HTMLAnchorElement[] = [];
    let index = 0;
    let trigger: HTMLElement | null = null;

    const preload = (link: HTMLAnchorElement | undefined): void => {
      if (link?.dataset['full']) new Image().src = link.dataset['full'];
    };

    const show = (i: number): void => {
      const link = list[i];
      if (!link) return;
      index = i;
      viewerImg.src = link.dataset['full'] ?? link.href;
      viewerImg.alt = link.dataset['alt'] ?? '';
      const caption = link.dataset['caption'] ?? '';
      viewerCaption.textContent = caption;
      viewerCaption.hidden = caption === '';
      viewerCount.textContent = `${String(i + 1)} of ${String(list.length)}`;
      preload(list[stepIndex(i, 1, list.length)]);
      preload(list[stepIndex(i, -1, list.length)]);
    };

    const move = (delta: number): void => {
      show(stepIndex(index, delta, list.length));
    };

    grid.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a.photo');
      if (!link) return;
      event.preventDefault();
      // The viewer steps through the photos shown now, in the current category.
      list = items
        .filter((li) => !li.hidden)
        .map((li) => li.querySelector<HTMLAnchorElement>('a.photo'))
        .filter((a): a is HTMLAnchorElement => a !== null);
      trigger = link;
      show(Math.max(list.indexOf(link), 0));
      document.body.classList.add('scroll-lock');
      viewer.showModal();
    });

    viewer.querySelector('[data-prev]')?.addEventListener('click', () => {
      move(-1);
    });
    viewer.querySelector('[data-next]')?.addEventListener('click', () => {
      move(1);
    });
    viewer.querySelector('[data-close]')?.addEventListener('click', () => {
      viewer.close();
    });
    viewer.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') move(1);
      else if (event.key === 'ArrowLeft') move(-1);
    });
    viewer.addEventListener('click', (event) => {
      // A click on the dark space around the photo closes the viewer.
      if (event.target === viewer) viewer.close();
    });
    // Swipe on touch screens.
    let startX: number | null = null;
    viewer.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') startX = event.clientX;
    });
    viewer.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
    });
    viewer.addEventListener('close', () => {
      document.body.classList.remove('scroll-lock');
      viewerImg.removeAttribute('src');
      trigger?.focus({ preventScroll: reducedMotion.matches });
      trigger = null;
    });
  }
}
