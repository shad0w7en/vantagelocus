import type { ImageMetadata } from 'astro';

type Modules = Record<string, { default: ImageMetadata }>;
const pattern = '*.{jpg,jpeg,png,webp,avif,svg}';

const frames = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/frames/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true },
) as Modules;
const hero = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/hero/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true },
) as Modules;

const photos = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/photos/*/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true },
) as Modules;

const folders = { frames, hero, photos } as const;
export type MediaFolder = keyof typeof folders;

/** Looks up an image by folder and file name. Fails the build with a clear message if it is missing. */
export function image(folder: MediaFolder, file: string): ImageMetadata {
  const found = folders[folder][`../assets/${folder}/${file}`];
  if (!found) {
    throw new Error(`Image not found: src/assets/${folder}/${file} (allowed: ${pattern})`);
  }
  return found.default;
}

export function imageFiles(folder: MediaFolder): string[] {
  return Object.keys(folders[folder]).map((k) => k.split('/').pop() ?? k);
}
