import { describe, expect, it } from 'vitest';
import {
  FILMS_PER_PAGE,
  ROTATE_MS,
  chunk,
  clampIndex,
  dotLabel,
  loopIndex,
  loopPages,
  nearestIndex,
} from '../../src/lib/slider';

describe('work slider logic', () => {
  it('shows six films per page', () => {
    expect(FILMS_PER_PAGE).toBe(6);
  });

  it('splits films into pages in order, with a shorter last page', () => {
    const films = [1, 2, 3, 4, 5, 6, 7];
    expect(chunk(films, 6)).toEqual([[1, 2, 3, 4, 5, 6], [7]]);
    expect(chunk(films.slice(0, 6), 6)).toEqual([[1, 2, 3, 4, 5, 6]]);
    expect(chunk([], 6)).toEqual([]);
  });

  it('accommodates any number of new films', () => {
    const films = Array.from({ length: 25 }, (_, i) => i);
    const pages = chunk(films, 6);
    expect(pages).toHaveLength(5);
    expect(pages.flat()).toEqual(films);
    expect(pages.every((p) => p.length <= 6)).toBe(true);
  });

  it('rejects a page size that is not a positive whole number', () => {
    expect(() => chunk([1], 0)).toThrow(/positive integer/);
    expect(() => chunk([1], 1.5)).toThrow(/positive integer/);
  });

  it('finds the snap position nearest the scroll offset', () => {
    expect(nearestIndex([0, 1000, 2000], 0)).toBe(0);
    expect(nearestIndex([0, 1000, 2000], 640)).toBe(1);
    expect(nearestIndex([0, 1000, 2000], 2400)).toBe(2);
    expect(nearestIndex([], 100)).toBe(0);
  });

  it('keeps an index in range', () => {
    expect(clampIndex(-1, 3)).toBe(0);
    expect(clampIndex(5, 3)).toBe(2);
    expect(clampIndex(1, 3)).toBe(1);
    expect(clampIndex(0, 0)).toBe(0);
  });

  it('labels each dot by the films it shows', () => {
    expect(dotLabel(0, 6, 7)).toBe('Show films 1 to 6 of 7');
    expect(dotLabel(1, 6, 7)).toBe('Show film 7 of 7');
    expect(dotLabel(1, 6, 9)).toBe('Show films 7 to 9 of 9');
    expect(dotLabel(2, 1, 7)).toBe('Show film 3 of 7');
  });
});

describe('looping pages', () => {
  it('keeps every page full by wrapping to the first films', () => {
    const pages = loopPages([1, 2, 3, 4, 5, 6, 7], 6);
    expect(pages.map((p) => p.map((s) => s.item))).toEqual([
      [1, 2, 3, 4, 5, 6],
      [7, 1, 2, 3, 4, 5],
    ]);
    expect(pages[1]?.map((s) => s.repeat)).toEqual([false, true, true, true, true, true]);
    expect(pages[0]?.some((s) => s.repeat)).toBe(false);
  });
  it('needs no repeats when the films fill whole pages, or fit on one', () => {
    const twelve = loopPages(
      Array.from({ length: 12 }, (_, i) => i),
      6,
    );
    expect(twelve.flat().some((s) => s.repeat)).toBe(false);
    const four = loopPages([1, 2, 3, 4], 6);
    expect(four).toEqual([[1, 2, 3, 4].map((item) => ({ item, repeat: false }))]);
    expect(loopPages([], 6)).toEqual([]);
  });
  it('maps positions past the end back to the start, and before the start to the end', () => {
    expect(loopIndex(2, 2)).toBe(0);
    expect(loopIndex(3, 2)).toBe(1);
    expect(loopIndex(-1, 2)).toBe(1);
    expect(loopIndex(1, 7)).toBe(1);
    expect(loopIndex(5, 0)).toBe(0);
  });
  it('rotates slowly enough to read, with a pause control', () => {
    expect(ROTATE_MS).toBeGreaterThanOrEqual(5000);
  });
});
