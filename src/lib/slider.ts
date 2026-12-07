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
