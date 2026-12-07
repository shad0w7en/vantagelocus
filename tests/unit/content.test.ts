import { describe, expect, it } from 'vitest';
import {
  contentSchema,
  loadContent,
  placeholderSections,
  type ContentInput,
} from '../../src/lib/content';
import { contentInput } from '../../src/data/content';
import { imageFiles } from '../../src/data/media';
import { projectInputs } from '../../src/data/projects';

const real: ContentInput = {
  hero: {
    file: 'hero.jpg',
    alt: 'Uttam filming on a rooftop at dusk',
    video: { youtubeId: 'abcdefghijk', start: 5, end: 25 },
  },
  about: { heading: 'About', paragraphs: ['Delhi based.'], supportingLine: 'I also shoot stills.' },
};

describe('content schema', () => {
  it('accepts real content and defaults placeholder flags to false', () => {
    const c = contentSchema.parse(real);
    expect(placeholderSections(c)).toEqual([]);
  });
  it('needs descriptive alt text', () => {
    expect(() => contentSchema.parse({ ...real, hero: { file: 'a.jpg', alt: 'x' } })).toThrow();
  });
  it('lists which sections are still placeholders', () => {
    const c = contentSchema.parse({
      ...real,
      hero: { ...real.hero, placeholder: true },
      about: { ...real.about, placeholder: true },
    });
    expect(placeholderSections(c)).toEqual(['hero', 'about']);
  });
  it('rejects placeholders only in strict mode', () => {
    const withPlaceholder: ContentInput = { ...real, about: { ...real.about, placeholder: true } };
    expect(loadContent(withPlaceholder, false).about.placeholder).toBe(true);
    expect(() => loadContent(withPlaceholder, true)).toThrow(/about/);
    expect(loadContent(real, true).hero.file).toBe('hero.jpg');
  });
  it('treats a hero without its video as unfinished', () => {
    const noVideo = contentSchema.parse({ ...real, hero: { file: 'a.jpg', alt: 'A still frame' } });
    expect(placeholderSections(noVideo)).toEqual(['hero video']);
  });
  it('validates the hero video id and loop times', () => {
    const hero = (video: unknown) => ({ ...real, hero: { ...real.hero, video } });
    expect(() => contentSchema.parse(hero({ youtubeId: 'short' }))).toThrow(/11-character/);
    expect(() =>
      contentSchema.parse(hero({ youtubeId: 'abcdefghijk', start: 20, end: 10 })),
    ).toThrow(/after start/);
    expect(() => contentSchema.parse(hero({ youtubeId: 'abcdefghijk', start: -1 }))).toThrow();
    expect(
      contentSchema.parse(hero({ youtubeId: 'abcdefghijk' })).hero.video?.start,
    ).toBeUndefined();
  });
});

describe('shipped content and media', () => {
  it('is valid, with a real hero and the about text still a placeholder', () => {
    const c = loadContent(contentInput, false);
    expect(placeholderSections(c)).toEqual(['about']);
  });
  it('refers only to image files that exist', () => {
    expect(imageFiles('hero')).toContain(contentInput.hero.file);
    for (const p of projectInputs) expect(imageFiles('frames')).toContain(p.thumbnail.file);
  });
});
