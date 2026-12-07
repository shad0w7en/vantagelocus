import type { ContentInput } from '../lib/content';

/**
 * Words and pictures for the Hero, Style and About sections.
 * Replace each block, then set its `placeholder` to false. A strict build refuses to ship placeholders.
 * Image files live in src/assets/hero and src/assets/style.
 */
export const contentInput: ContentInput = {
  hero: {
    // The poster: the hero video's YouTube thumbnail. It shows first, and alone for reduced motion
    // or Save-Data. To loop only part of the video, add start and end in seconds to `video`.
    file: 'hero-poster.jpg',
    alt: 'A bright, newly finished living room with wooden cabinets, cove lighting and a marble floor',
    video: { youtubeId: 'vp4ZWqgSIaA' },
  },
  style: {
    heading: 'How I shoot',
    paragraphs: [
      'Sample text. Replace this with two or three sentences, in your own words, about how you shoot.',
    ],
    stills: [1, 2, 3, 4, 5].map((n) => ({
      file: `still-${String(n)}.svg`,
      alt: `Placeholder portrait still number ${String(n)}`,
    })),
    placeholder: true,
  },
  about: {
    heading: 'About',
    paragraphs: ['Sample text. Replace this with your background and what you like to shoot.'],
    supportingLine: 'I also shoot stills and edit photos and video.',
    placeholder: true,
  },
};
