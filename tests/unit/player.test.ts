import { describe, expect, it } from 'vitest';
import { findProject, playerModel, playerModelFrom } from '../../src/lib/player';
import { validateProjects } from '../../src/lib/projects';

const source = {
  slug: 'boxing-nationals',
  title: 'Boxing nationals',
  description: 'A day at the championship.',
  youtubeId: 'abcDEF12345',
};

describe('player model', () => {
  it('embeds the full video from the privacy-friendly domain and autoplays', () => {
    const m = playerModelFrom(source);
    expect(m.embedUrl).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abcDEF12345\?/);
    expect(m.embedUrl).toContain('autoplay=1');
    expect(m.watchUrl).toBe('https://www.youtube.com/watch?v=abcDEF12345');
  });
  it('has no Instagram link unless the project has one', () => {
    expect(playerModelFrom(source).instagramUrl).toBeNull();
    expect(playerModelFrom({ ...source, instagramUrl: '' }).instagramUrl).toBeNull();
    const withIg = playerModelFrom({
      ...source,
      instagramUrl: 'https://www.instagram.com/reel/C1a2B3c4D5e/',
    });
    expect(withIg.instagramUrl).toBe('https://www.instagram.com/reel/C1a2B3c4D5e/');
  });
  it('refuses a bad Instagram link or video id', () => {
    expect(() =>
      playerModelFrom({ ...source, instagramUrl: 'https://evil.example/reel/x/' }),
    ).toThrow();
    expect(() => playerModelFrom({ ...source, youtubeId: 'bad' })).toThrow();
  });
  it('builds from a validated project and finds projects by slug', () => {
    const projects = validateProjects([
      {
        ...source,
        category: 'Sports',
        thumbnail: { file: 'a.jpg', alt: 'A boxing ring at night' },
        order: 1,
      },
    ]);
    expect(findProject(projects, 'boxing-nationals')?.title).toBe('Boxing nationals');
    expect(findProject(projects, 'missing')).toBeUndefined();
    const [project] = projects;
    expect(project && playerModel(project).title).toBe('Boxing nationals');
  });
});
