/** Films per page of the Work slider on tablets and up: 2 rows of 3 (owner's choice, 7 Dec 2026). */
export const FILMS_PER_PAGE = 6;

/** Splits a list into pages of `size`, keeping order. The last page may be shorter. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1) throw new Error(`Page size must be a positive integer`);
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
}

/** Index of the snap position closest to the current scroll offset. */
export function nearestIndex(positions: readonly number[], scrollLeft: number): number {
  let best = 0;
  let bestDistance = Infinity;
  positions.forEach((position, i) => {
    const distance = Math.abs(position - scrollLeft);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  });
  return best;
}

/** Keeps an index inside 0 … count - 1. */
export function clampIndex(index: number, count: number): number {
  return Math.min(Math.max(index, 0), Math.max(count - 1, 0));
}

/** Words for a dot button: a page of films on wide screens, a single film on phones. */
export function dotLabel(index: number, perStep: number, total: number): string {
  if (perStep === 1) return `Show film ${String(index + 1)} of ${String(total)}`;
  const first = index * perStep + 1;
  const last = Math.min(first + perStep - 1, total);
  return first === last
    ? `Show film ${String(first)} of ${String(total)}`
    : `Show films ${String(first)} to ${String(last)} of ${String(total)}`;
}

export interface Slot<T> {
  item: T;
  /** True when the slot repeats a film from the start of the list, to keep the last page full. */
  repeat: boolean;
}

/**
 * Pages for a looping slider: every page is full. Past the end of the list the films wrap round to
 * the start (7 films in sixes: 1-6, then 7 and 1-5), so no page is ever half empty. With no more
 * films than one page holds, there is a single page and nothing repeats.
 */
export function loopPages<T>(items: readonly T[], size: number): Slot<T>[][] {
  const pages = chunk(items, size);
  if (pages.length < 2) return pages.map((page) => page.map((item) => ({ item, repeat: false })));
  return pages.map((_, p) =>
    Array.from({ length: size }, (_, j) => {
      const position = p * size + j;
      return { item: items[position % items.length] as T, repeat: position >= items.length };
    }),
  );
}

/** Where a loop lands: positions past the real ones are clones of the start, so map them back. */
export function loopIndex(index: number, realCount: number): number {
  if (realCount < 1) return 0;
  return ((index % realCount) + realCount) % realCount;
}

/** Milliseconds between automatic moves. Over 5 s, so WCAG 2.2.2 requires the pause button it has. */
export const ROTATE_MS = 6000;
