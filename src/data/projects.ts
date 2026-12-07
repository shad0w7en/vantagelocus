import type { ProjectInput } from '../lib/projects';

/**
 * ADD YOUR FILMS HERE. One block per film, in this file only.
 * Put each thumbnail in src/assets/frames and name it in `thumbnail.file`.
 * `youtubeId` is the 11 characters after `youtu.be/` (or `v=`) in the YouTube link.
 * Add `instagramUrl` (an instagram.com/reel/... or /p/... link) to show "View on Instagram" in the player.
 *
 * Titles, categories and descriptions below are drafts written from what each video shows
 * (7 Dec 2026), for the owner to review. The brand films are personal spec work, not client work
 * (owner's answer, 7 Dec 2026), so their category says "Spec ad". Thumbnails are each video's
 * YouTube thumbnail. Order: spec ads first, then travel (owner's choice, 7 Dec 2026); Boxing,
 * added later the same day, comes last.
 */
export const projectInputs: ProjectInput[] = [
  {
    slug: 'black-musk',
    title: 'Black Musk',
    category: 'Spec ad',
    description: 'A spec ad for a men’s perfume.',
    thumbnail: {
      file: 'black-musk.jpg',
      alt: 'A black perfume bottle labelled Black Musk on white, under the words A Mens Perfume',
    },
    youtubeId: 'Ruhjqt7rJe0',
    featured: true,
    order: 1,
  },
  {
    slug: 'maggi',
    title: 'Maggi',
    category: 'Spec ad',
    description: 'A food film made as a spec ad.',
    thumbnail: {
      file: 'maggi.jpg',
      alt: 'A hand slicing a red onion with a pink knife on a wooden board',
    },
    youtubeId: 'p6WD4C7_K5c',
    featured: true,
    order: 2,
  },
  {
    slug: 'muscleblaze',
    title: 'MuscleBlaze',
    category: 'Spec ad',
    description: 'A gym film made as a spec ad.',
    thumbnail: {
      file: 'muscleblaze.jpg',
      alt: 'A man lying back on a gym machine in low light',
    },
    youtubeId: 'xUurj6pBFgM',
    featured: true,
    order: 3,
  },
  {
    slug: 'kuari',
    title: 'Kuari',
    category: 'Travel',
    description: 'A mountain trek, filmed on the trail.',
    thumbnail: {
      file: 'kuari.jpg',
      alt: 'A trekker in a beanie and mirrored sunglasses with a backpack, on a forest trail',
    },
    youtubeId: 'nv8bEuL7-EM',
    order: 4,
  },
  {
    slug: 'pahad',
    title: 'Pahad',
    category: 'Travel',
    description: 'A shepherd and his flock in a pine forest in the hills.',
    thumbnail: {
      file: 'pahad.jpg',
      alt: 'A shepherd with a stick walking past sheep and a black dog in a pine forest clearing',
    },
    youtubeId: 'THlTYOZJAwI',
    order: 5,
  },
  {
    slug: 'kashmir',
    title: 'Kashmir',
    category: 'Travel',
    description: 'Snow peaks, pine forests and meadows in Kashmir.',
    thumbnail: {
      file: 'kashmir.jpg',
      alt: 'Snow-capped mountains above pine forest and a green meadow, with the title Kashmir',
    },
    youtubeId: 'bnAslbry5uM',
    order: 6,
  },
  {
    slug: 'shikara',
    title: 'Shikara',
    category: 'Travel',
    description: 'A shikara on the water in Kashmir.',
    thumbnail: {
      file: 'shikara.jpg',
      alt: 'A covered wooden shikara boat moored among green reeds on a lake',
    },
    youtubeId: 'PedrKZADD1k',
    order: 7,
  },
  {
    slug: 'boxing',
    title: 'Boxing',
    category: 'Sport',
    description: 'Young boxers training in the ring at a boxing gym.',
    thumbnail: {
      file: 'boxing.jpg',
      alt: 'A young boxer in a blue headguard and vest sticking out his tongue in a boxing ring',
    },
    youtubeId: 'aPKvKLcrGrg',
    order: 8,
  },
];
