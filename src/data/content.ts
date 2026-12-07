import type { ContentInput } from '../lib/content';

/**
 * Words and pictures for the Hero and About sections. Photos are in src/data/photos.ts.
 * Replace each block, then set its `placeholder` to false. A strict build refuses to ship placeholders.
 * The hero poster lives in src/assets/hero.
 */
export const contentInput: ContentInput = {
  hero: {
    // The poster: the hero video's YouTube thumbnail. It shows first, and alone for reduced motion
    // or Save-Data. To loop only part of the video, add start and end in seconds to `video`.
    file: 'hero-poster.jpg',
    alt: 'A bright, newly finished living room with wooden cabinets, cove lighting and a marble floor',
    video: { youtubeId: 'vp4ZWqgSIaA' },
  },
  about: {
    heading: 'About',
    paragraphs: ['Sample text. Replace this with your background and what you like to shoot.'],
    supportingLine: 'I edit my own photos and films.',
    placeholder: true,
  },
};
