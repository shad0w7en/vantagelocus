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
    // The owner's own words (approved 9 Dec 2026).
    paragraphs: [
      'I’m Uttam. It began with street photography, wandering through my hometown with a camera in hand, finding beauty in the ordinary. That love for composition eventually led me to cinematography, where I discovered the magic of moving images. But photography has never left my heart; both remain equally close to it.',
      'Whatever I create today will always carry a piece of the boy who once wandered those streets, chasing moments with a camera in his hand.',
    ],
    supportingLine:
      'I edit every photo and film myself, so the look you see here is the look you get.',
    placeholder: false,
  },
};
