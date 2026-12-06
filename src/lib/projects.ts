import { z } from 'zod';
import { isValidInstagramPostUrl, isValidSlug, isValidYoutubeId } from './urls';

export const projectSchema = z.object({
  slug: z.string().refine(isValidSlug, 'slug must be lowercase words joined by hyphens'),
  title: z.string().trim().min(2),
  description: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2),
  thumbnail: z.object({
    /** File name inside src/assets/frames. */
    file: z.string().min(1),
    alt: z.string().trim().min(5, 'thumbnail alt text must describe the frame'),
  }),
  youtubeId: z.string().refine(isValidYoutubeId, 'youtubeId must be an 11-character YouTube id'),
  instagramUrl: z
    .string()
    .refine(isValidInstagramPostUrl, 'instagramUrl must be an instagram.com /reel/ or /p/ link')
    .optional(),
  featured: z.boolean().default(false),
  order: z.number().int().nonnegative(),
  /** True for sample content. A strict build fails while any project is a placeholder. */
  placeholder: z.boolean().default(false),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectInput = z.input<typeof projectSchema>;

export function validateProjects(input: readonly ProjectInput[]): Project[] {
  const projects = z.array(projectSchema).parse(input);
  const seenSlugs = new Set<string>();
  const seenOrders = new Set<number>();
  for (const p of projects) {
    if (seenSlugs.has(p.slug)) throw new Error(`Duplicate project slug: ${p.slug}`);
    if (seenOrders.has(p.order)) throw new Error(`Duplicate project order: ${p.order}`);
    seenSlugs.add(p.slug);
    seenOrders.add(p.order);
  }
  return projects;
}

export function sortProjects(projects: readonly Project[]): Project[] {
  return [...projects].sort((a, b) => a.order - b.order);
}

export function assertNoPlaceholders(projects: readonly Project[]): void {
  const left = projects.filter((p) => p.placeholder).map((p) => p.slug);
  if (left.length > 0) {
    throw new Error(`Strict build: placeholder projects remain: ${left.join(', ')}`);
  }
}

/** Validates, sorts, and (in strict mode) rejects placeholders. */
export function loadProjects(input: readonly ProjectInput[], strict: boolean): Project[] {
  const projects = sortProjects(validateProjects(input));
  if (strict) assertNoPlaceholders(projects);
  return projects;
}
