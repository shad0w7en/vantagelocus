import type { ProjectInput } from '../lib/projects';

/**
 * ADD YOUR FILMS HERE. One block per film, in this file only.
 * Put each thumbnail in src/assets/frames and name it in `thumbnail.file`.
 * Every block marked `placeholder: true` is sample content: delete it or set
 * `placeholder: false` once it is real. A strict build refuses to ship placeholders.
 */
const frame = { file: 'placeholder-frame.svg', alt: 'Placeholder frame for a film thumbnail' };

export const projectInputs: ProjectInput[] = Array.from({ length: 6 }, (_, i) => ({
  slug: `placeholder-film-${String(i + 1)}`,
  title: `Placeholder film ${String(i + 1)}`,
  description: 'Sample entry. Replace with the real film.',
  category: 'Film',
  thumbnail: frame,
  youtubeId: 'AAAAAAAAAAA',
  ...(i < 2 ? { instagramUrl: 'https://www.instagram.com/reel/AAAAAAAAAAA/' } : {}),
  featured: i < 3,
  order: i + 1,
  placeholder: true,
}));
