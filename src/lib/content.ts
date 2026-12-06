import { z } from 'zod';

const image = z.object({
  file: z.string().min(1),
  alt: z.string().trim().min(5, 'alt text must describe the image'),
});

export const contentSchema = z.object({
  hero: image.extend({ placeholder: z.boolean().default(false) }),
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
