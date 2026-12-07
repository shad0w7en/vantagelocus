import type { PhotosInput } from '../lib/photos';

/**
 * ADD YOUR PHOTOS HERE. One line per photo, in the order they should appear.
 * Put each file in src/assets/photos/<folder>/ (for example travel/ladakh-road.jpg) and name it
 * in `file`. Full-size JPGs are fine: the build makes the smaller versions.
 * `category` is one of Travel, Product or Events (add more in src/lib/photos.ts).
 * `alt` describes the photo for people who cannot see it. `caption` is optional and shows on hover
 * and in the viewer.
 * Events: only photos the people in them have agreed to, and no client or event names unless the
 * owner says so.
 *
 * The photos below are marked placeholders. Replace them, then set `placeholder` to false.
 * A strict build refuses to ship placeholders.
 */
export const photosInput: PhotosInput = {
  photos: [
    {
      file: 'travel/placeholder-1.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 1',
    },
    {
      file: 'travel/placeholder-2.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 2',
    },
    {
      file: 'travel/placeholder-3.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 3',
    },
    {
      file: 'travel/placeholder-4.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 4',
    },
    {
      file: 'travel/placeholder-5.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 5',
    },
    {
      file: 'travel/placeholder-6.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 6',
    },
    {
      file: 'travel/placeholder-7.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 7',
    },
    {
      file: 'travel/placeholder-8.svg',
      category: 'Travel',
      alt: 'Placeholder travel photo number 8',
    },
    {
      file: 'product/placeholder-1.svg',
      category: 'Product',
      alt: 'Placeholder product photo number 1',
    },
    {
      file: 'product/placeholder-2.svg',
      category: 'Product',
      alt: 'Placeholder product photo number 2',
    },
    {
      file: 'product/placeholder-3.svg',
      category: 'Product',
      alt: 'Placeholder product photo number 3',
    },
    {
      file: 'product/placeholder-4.svg',
      category: 'Product',
      alt: 'Placeholder product photo number 4',
    },
    {
      file: 'product/placeholder-5.svg',
      category: 'Product',
      alt: 'Placeholder product photo number 5',
    },
    {
      file: 'product/placeholder-6.svg',
      category: 'Product',
      alt: 'Placeholder product photo number 6',
    },
    {
      file: 'events/placeholder-1.svg',
      category: 'Events',
      alt: 'Placeholder events photo number 1',
    },
    {
      file: 'events/placeholder-2.svg',
      category: 'Events',
      alt: 'Placeholder events photo number 2',
    },
    {
      file: 'events/placeholder-3.svg',
      category: 'Events',
      alt: 'Placeholder events photo number 3',
    },
    {
      file: 'events/placeholder-4.svg',
      category: 'Events',
      alt: 'Placeholder events photo number 4',
    },
    {
      file: 'events/placeholder-5.svg',
      category: 'Events',
      alt: 'Placeholder events photo number 5',
    },
    {
      file: 'events/placeholder-6.svg',
      category: 'Events',
      alt: 'Placeholder events photo number 6',
    },
  ],
  placeholder: true,
};
