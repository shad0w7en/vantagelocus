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
    // Draft written from the photos and films on this site, until the owner sends his own facts.
    // Still marked as a placeholder, so a strict build reminds us to replace it.
    paragraphs: [
      'I’m Uttam Yadav, a photographer and filmmaker, and I go where the picture is. So far that has meant ringside at the school games, a cold hillside at night waiting for one tent to glow under the Milky Way, and a mountain meadow beside a shepherd and his lamb.',
      'If it moves, I want it in frame: a judo throw at full stretch, a backhand, a slice of pizza trailing cheese, two motorbikes parked beside a river in full flood.',
      'I make films too, from spec ads to travel to a boxing film. Any city in India works. Bring the idea, and I’ll find where to stand.',
    ],
    supportingLine:
      'I edit every photo and film myself, so the look you see here is the look you get.',
    placeholder: true,
  },
};
