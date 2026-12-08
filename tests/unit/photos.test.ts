import { describe, expect, it } from 'vitest';
import {
  PHOTO_ROWS,
  PHOTO_CATEGORIES,
  categoriesIn,
  loadPhotos,
  matchingCount,
  photosSchema,
  shapeFor,
  statusText,
  stepIndex,
  visiblePhotos,
  withinRows,
  lastRowFit,
  spreadEvenly,
} from '../../src/lib/photos';
import { photosInput } from '../../src/data/photos';
import { imageFiles } from '../../src/data/media';

const one = { file: 'travel/a.jpg', category: 'Travel', alt: 'A road through hills' } as const;

describe('photo data', () => {
  it('needs a known category, a folder path and descriptive alt text', () => {
    expect(() => photosSchema.parse({ photos: [{ ...one, category: 'Weddings' }] })).toThrow();
    expect(() => photosSchema.parse({ photos: [{ ...one, file: 'a.jpg' }] })).toThrow();
    expect(() => photosSchema.parse({ photos: [{ ...one, alt: 'img' }] })).toThrow();
    expect(photosSchema.parse({ photos: [one] }).placeholder).toBe(false);
  });

  it('refuses placeholder photos in a strict build only', () => {
    const input = { photos: [one], placeholder: true };
    expect(loadPhotos(input, false).placeholder).toBe(true);
    expect(() => loadPhotos(input, true)).toThrow(/photos/);
    expect(loadPhotos({ photos: [one] }, true).photos).toHaveLength(1);
  });

  it('lists only the categories that have photos, in button order', () => {
    expect(categoriesIn([{ category: 'Food' }, { category: 'Travel' }])).toEqual([
      'Travel',
      'Food',
    ]);
    expect(categoriesIn([])).toEqual([]);
    expect(PHOTO_CATEGORIES).toEqual(['Travel', 'Portraits', 'Sports', 'Food']);
  });

  it('ships with every listed file present and no placeholders left', () => {
    const files = imageFiles('photos');
    for (const p of photosInput.photos) expect(files).toContain(p.file.split('/').pop());
    expect(() => loadPhotos(photosInput, true)).not.toThrow();
    expect(new Set(photosInput.photos.map((p) => p.category)).size).toBe(4);
    expect(photosInput.photos.length).toBeGreaterThan(12);
  });
});

describe('photo frames', () => {
  it('picks the nearest common shape', () => {
    expect(shapeFor(4000, 6000)).toBe('r2x3');
    expect(shapeFor(6000, 4000)).toBe('r3x2');
    expect(shapeFor(1920, 1080)).toBe('r16x9');
    expect(shapeFor(1080, 1350)).toBe('r4x5');
    expect(shapeFor(1000, 1000)).toBe('r1x1');
    expect(shapeFor(3000, 1000)).toBe('r2x1');
    expect(shapeFor(3000, 4000)).toBe('r3x4');
    expect(shapeFor(4000, 3000)).toBe('r4x3');
  });
  it('rejects an impossible size', () => {
    expect(() => shapeFor(0, 100)).toThrow();
    expect(() => shapeFor(100, Number.NaN)).toThrow();
  });
});

describe('filter and show more', () => {
  const cats = ['Travel', 'Sports', 'Travel', 'Food', 'Travel'];
  it('shows the first matches up to the limit', () => {
    expect(visiblePhotos(cats, 'All', 3)).toEqual([true, true, true, false, false]);
    expect(visiblePhotos(cats, 'Travel', 2)).toEqual([true, false, true, false, false]);
    expect(visiblePhotos(cats, 'Food', 12)).toEqual([false, false, false, true, false]);
  });
  it('keeps whole rows: two at first', () => {
    expect(PHOTO_ROWS).toBe(2);
    // Three rows at 0, 300 and 600 px; the filter hides the fourth photo.
    const tops = [0, 0, 300.4, null, 299.6, 600, 600];
    expect(withinRows(tops, 2)).toEqual([true, true, true, false, true, false, false]);
    expect(withinRows(tops, 1)).toEqual([true, true, false, false, false, false, false]);
    expect(withinRows(tops, 4)).toEqual([true, true, true, false, true, true, true]);
    expect(withinRows([], 2)).toEqual([]);
  });
  it('counts the matches', () => {
    expect(matchingCount(cats, 'All')).toBe(5);
    expect(matchingCount(cats, 'Travel')).toBe(3);
    expect(matchingCount(cats, 'Weddings')).toBe(0);
  });
  it('describes what is shown', () => {
    expect(statusText(12, 20, 'All')).toBe('Showing 12 of 20 photos');
    expect(statusText(3, 3, 'Travel')).toBe('Showing 3 travel photos');
    expect(statusText(1, 1, 'Food')).toBe('Showing 1 food photo');
  });
  it('steps through photos in the viewer, wrapping round', () => {
    expect(stepIndex(0, 1, 3)).toBe(1);
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, -1, 3)).toBe(2);
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});

describe('last row fit', () => {
  it('matches the row above unless that height would nearly fill the width', () => {
    // One 3:2 photo at 200 px high is 300 px wide: far short of 1000.
    expect(lastRowFit([1.5], 200, 10, 1000)).toBe('match');
    // Three 3:2 photos: 900 + 20 gap = 920, over 85% of 1000.
    expect(lastRowFit([1.5, 1.5, 1.5], 200, 10, 1000)).toBe('stretch');
    expect(lastRowFit([1.5, 1.5], 200, 10, 1000)).toBe('match');
  });
});

describe('spreading categories', () => {
  it('spreads each list evenly and keeps its order', () => {
    expect(spreadEvenly([['a1', 'a2', 'a3', 'a4'], ['b1', 'b2'], ['c1']])).toEqual([
      'a1',
      'b1',
      'a2',
      'c1',
      'a3',
      'b2',
      'a4',
    ]);
    expect(spreadEvenly([[], ['x']])).toEqual(['x']);
  });

  it('shows every category among the first photos of the All view', () => {
    const first = photosInput.photos.slice(0, 2 * PHOTO_CATEGORIES.length);
    expect(new Set(first.map((p) => p.category))).toEqual(new Set(PHOTO_CATEGORIES));
  });
});
