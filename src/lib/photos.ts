import { z } from 'zod';

/** Photo categories in the order their buttons appear. Add one here to offer a new category. */
export const PHOTO_CATEGORIES = ['Travel', 'Portraits', 'Sports', 'Food'] as const;
export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

/** Rows of photos shown before "Show more", and how many more rows each press adds (owner's choice, 7 Dec 2026). */
export const PHOTO_ROWS = 2;

const photo = z.object({
  /** Path inside src/assets/photos, e.g. `travel/ladakh-road.jpg`. */
  file: z.string().regex(/^[a-z0-9-]+\/[\w.-]+$/i, 'file must be "<folder>/<name>"'),
  category: z.enum(PHOTO_CATEGORIES),
  alt: z.string().trim().min(5, 'alt text must describe the photo'),
  caption: z.string().trim().min(2).optional(),
});

export const photosSchema = z.object({
  photos: z.array(photo),
  /** True while the photos are stand-ins. A strict build refuses to ship them. */
  placeholder: z.boolean().default(false),
});

export type Photo = z.infer<typeof photo>;
export type Photos = z.infer<typeof photosSchema>;
export type PhotosInput = z.input<typeof photosSchema>;

export function loadPhotos(input: PhotosInput, strict: boolean): Photos {
  const photos = photosSchema.parse(input);
  if (strict && photos.placeholder) {
    throw new Error('Strict build: placeholder content remains in: photos');
  }
  return photos;
}

/**
 * Merges lists into one, spreading each evenly through the result in proportion to its length, so
 * the All view mixes every category from the first row instead of showing one category at a time.
 * Each list keeps its own order, so a single category's view is unchanged. Ties go to the earlier
 * list.
 */
export function spreadEvenly<T>(lists: readonly (readonly T[])[]): T[] {
  return lists
    .flatMap((items, list) =>
      items.map((item, i) => ({ item, list, at: (i + 0.5) / items.length })),
    )
    .sort((a, b) => a.at - b.at || a.list - b.list)
    .map((x) => x.item);
}

/** Categories that have at least one photo, in button order. */
export function categoriesIn(photos: readonly Pick<Photo, 'category'>[]): PhotoCategory[] {
  return PHOTO_CATEGORIES.filter((c) => photos.some((p) => p.category === c));
}

/**
 * Frame shapes a photo can take. The CSP allows no inline styles, so each photo gets the class of
 * the nearest shape instead of its exact ratio; the picture fills the frame with at most a sliver
 * cropped.
 */
export const SHAPES = [
  { name: 'r2x3', ratio: 2 / 3 },
  { name: 'r3x4', ratio: 3 / 4 },
  { name: 'r4x5', ratio: 4 / 5 },
  { name: 'r1x1', ratio: 1 },
  { name: 'r4x3', ratio: 4 / 3 },
  { name: 'r3x2', ratio: 3 / 2 },
  { name: 'r16x9', ratio: 16 / 9 },
  { name: 'r2x1', ratio: 2 },
] as const;
export type ShapeName = (typeof SHAPES)[number]['name'];

/** The shape nearest a photo's width and height, compared on a log scale so tall and wide weigh equally. */
export function shapeFor(width: number, height: number): ShapeName {
  if (!(width > 0) || !(height > 0)) throw new Error('Photo size must be positive');
  const ratio = Math.log(width / height);
  let best: ShapeName = 'r3x2';
  let bestDistance = Infinity;
  for (const shape of SHAPES) {
    const distance = Math.abs(Math.log(shape.ratio) - ratio);
    if (distance < bestDistance) {
      best = shape.name;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Which photos to show for a category filter ('All' or a category) and a limit: the first `limit`
 * photos that match, in order.
 */
export function visiblePhotos(
  categories: readonly string[],
  filter: string,
  limit: number,
): boolean[] {
  let shown = 0;
  return categories.map((category) => {
    if (filter !== 'All' && category !== filter) return false;
    shown += 1;
    return shown <= limit;
  });
}

/**
 * Which photos fall within the first `rows` rows. `tops` holds each photo's distance from the top
 * of the grid, or null for a photo the filter hides. Photos on one row share a top (to the pixel).
 */
export function withinRows(tops: readonly (number | null)[], rows: number): boolean[] {
  const rowTops = [...new Set(tops.filter((t): t is number => t !== null).map(Math.round))].sort(
    (a, b) => a - b,
  );
  const cutoff = rowTops[rows];
  return tops.map((t) => t !== null && (cutoff === undefined || Math.round(t) < cutoff));
}

/**
 * How to lay out the last row once every photo shows. Left alone, its photos keep their starting
 * height, shorter than the full rows above. Instead, give them the height of the row above
 * ('match'), or stretch them across the width ('stretch') when that height would already fill or
 * nearly fill the row. `ratios` are the last row's width-to-height ratios.
 */
export function lastRowFit(
  ratios: readonly number[],
  rowHeight: number,
  gap: number,
  width: number,
): 'match' | 'stretch' {
  const needed = ratios.reduce((sum, r) => sum + r * rowHeight, 0) + gap * (ratios.length - 1);
  return needed >= width * 0.85 ? 'stretch' : 'match';
}

/** How many photos match a filter in all, so the page knows whether "Show more" is needed. */
export function matchingCount(categories: readonly string[], filter: string): number {
  return filter === 'All' ? categories.length : categories.filter((c) => c === filter).length;
}

/** Words for the live status line after filtering, e.g. "Showing 12 of 20 photos". */
export function statusText(shown: number, total: number, filter: string): string {
  const noun = total === 1 ? 'photo' : 'photos';
  const which = filter === 'All' ? noun : `${filter.toLowerCase()} ${noun}`;
  return shown >= total
    ? `Showing ${String(total)} ${which}`
    : `Showing ${String(shown)} of ${String(total)} ${which}`;
}

/** Index of the photo after or before `index`, wrapping round at the ends. */
export function stepIndex(index: number, delta: number, count: number): number {
  if (count < 1) return 0;
  return (((index + delta) % count) + count) % count;
}
