import { describe, expect, it } from 'vitest';
import {
  assertNoPlaceholders,
  loadProjects,
  sortProjects,
  validateProjects,
  type ProjectInput,
} from '../../src/lib/projects';
import { projectInputs } from '../../src/data/projects';

const good: ProjectInput = {
  slug: 'boxing-nationals',
  title: 'Boxing nationals',
  description: 'A day at the national boxing championship.',
  category: 'Sports',
  thumbnail: { file: 'boxing.jpg', alt: 'Two boxers trading punches in a ring' },
  youtubeId: 'abcDEF12345',
  instagramUrl: 'https://www.instagram.com/reel/C1a2B3c4D5e/',
  order: 1,
};

describe('project schema', () => {
  it('accepts a valid project and applies defaults', () => {
    const [p] = validateProjects([good]);
    expect(p?.featured).toBe(false);
    expect(p?.placeholder).toBe(false);
  });
  it('allows a project without an Instagram link', () => {
    const rest: ProjectInput = { ...good };
    delete rest.instagramUrl;
    expect(validateProjects([rest])).toHaveLength(1);
  });
  it.each([
    ['bad slug', { slug: 'Bad Slug' }],
    ['short alt text', { thumbnail: { file: 'a.jpg', alt: 'a' } }],
    ['bad youtube id', { youtubeId: 'nope' }],
    ['bad instagram url', { instagramUrl: 'https://example.com/reel/x/' }],
    ['negative order', { order: -1 }],
    ['empty title', { title: ' ' }],
  ])('rejects %s', (_name, patch) => {
    expect(() => {
      validateProjects([{ ...good, ...patch }]);
    }).toThrow();
  });
  it('rejects duplicate slugs and duplicate orders', () => {
    expect(() => validateProjects([good, { ...good, order: 2 }])).toThrow(/slug/);
    expect(() => validateProjects([good, { ...good, slug: 'other', order: 1 }])).toThrow(/order/);
  });
});

describe('ordering and strict mode', () => {
  it('sorts by order without mutating the input', () => {
    const list = validateProjects([
      { ...good, slug: 'b', order: 2 },
      { ...good, slug: 'a', order: 1 },
    ]);
    expect(sortProjects(list).map((p) => p.slug)).toEqual(['a', 'b']);
    expect(list.map((p) => p.slug)).toEqual(['b', 'a']);
  });
  it('rejects placeholders only in strict mode', () => {
    const list = [{ ...good, placeholder: true }];
    expect(loadProjects(list, false)).toHaveLength(1);
    expect(() => loadProjects(list, true)).toThrow(/placeholder/i);
    expect(() => {
      assertNoPlaceholders(validateProjects([good]));
    }).not.toThrow();
  });
});

describe('shipped sample data', () => {
  it('is valid and every entry is marked as a placeholder', () => {
    const projects = loadProjects(projectInputs, false);
    expect(projects.length).toBeGreaterThan(0);
    expect(projects.every((p) => p.placeholder)).toBe(true);
  });
  it('fails a strict build until real projects replace the samples', () => {
    expect(() => loadProjects(projectInputs, true)).toThrow(/placeholder/i);
  });
});
