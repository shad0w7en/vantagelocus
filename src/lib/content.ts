import { z } from 'zod';

const image = z.object({
  file: z.string().min(1),
  alt: z.string().trim().min(5, 'alt text must describe the image'),
});

/** The YouTube video that plays behind the hero, optionally only one stretch of it. */
const heroVideo = z
  .object({
    youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'youtubeId must be the 11-character id'),
    start: z.number().int().nonnegative().optional(),
    end: z.number().int().positive().optional(),
  })
  .refine((v) => v.start === undefined || v.end === undefined || v.end > v.start, {
    error: 'end must be after start',
  });

export const contentSchema = z.object({
  /** `file` is the poster: it shows first, and alone when the video cannot or should not play. */
  hero: image.extend({
    video: heroVideo.optional(),
    placeholder: z.boolean().default(false),
  }),
  style: z.object({
    heading: z.string().min(2),
    paragraphs: z.array(z.string().min(2)).min(1).max(3),
    stills: z.array(image).length(5),
    placeholder: z.boolean().default(false),
  }),
  about: z.object({
    heading: z.string().min(2),
    paragraphs: z.array(z.string().min(2)).min(1).max(3),
    /** One line about photography and editing as supporting skills (confirmed by the owner). */
    supportingLine: z.string().min(2),
    placeholder: z.boolean().default(false),
  }),
});

export type Content = z.infer<typeof contentSchema>;
export type ContentInput = z.input<typeof contentSchema>;

export function placeholderSections(content: Content): string[] {
  const sections: string[] = [];
  if (content.hero.placeholder) sections.push('hero');
  // The approved design has a video hero (DESIGN_PLAN_V3), so a launch without one is incomplete.
  if (!content.hero.video) sections.push('hero video');
  if (content.style.placeholder) sections.push('style');
  if (content.about.placeholder) sections.push('about');
  return sections;
}

export function loadContent(input: ContentInput, strict: boolean): Content {
  const content = contentSchema.parse(input);
  const left = placeholderSections(content);
  if (strict && left.length > 0) {
    throw new Error(`Strict build: placeholder content remains in: ${left.join(', ')}`);
  }
  return content;
}
