import type { ContentInput } from '../lib/content';

/**
 * Words and pictures for the Hero, Style and About sections.
 * Replace each block, then set its `placeholder` to false. A strict build refuses to ship placeholders.
 * Image files live in src/assets/hero and src/assets/style.
 */
export const contentInput: ContentInput = {
  hero: {
    // The poster: a still from the hero video. It shows first, and alone for reduced motion or Save-Data.
    file: 'hero-placeholder.svg',
    // Add the hero video here. youtubeId is the 11 characters after `v=` in the YouTube link;
    // start and end (seconds) are optional and loop just that stretch:
    // video: { youtubeId: 'xxxxxxxxxxx', start: 12, end: 40 },
    alt: 'Placeholder hero image in dark indigo with a warm glow',
    placeholder: true,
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
