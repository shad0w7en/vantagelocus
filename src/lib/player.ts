import type { Project } from './projects';
import { isValidInstagramPostUrl, youtubeEmbedUrl, youtubeWatchUrl } from './urls';

export interface PlayerModel {
  slug: string;
  title: string;
  description: string;
  embedUrl: string;
  watchUrl: string;
  /** Present only when the project has an Instagram post or reel. */
  instagramUrl: string | null;
}

export function findProject(projects: readonly Project[], slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export interface PlayerSource {
  slug: string;
  title: string;
  description: string;
  youtubeId: string;
  instagramUrl?: string | undefined;
}

/** Builds everything the player dialog shows. The embed autoplays because it only opens on a click. */
export function playerModelFrom(source: PlayerSource): PlayerModel {
  const instagramUrl = source.instagramUrl;
  if (instagramUrl !== undefined && instagramUrl !== '' && !isValidInstagramPostUrl(instagramUrl)) {
    throw new Error(`Invalid Instagram post url: ${instagramUrl}`);
  }
  return {
    slug: source.slug,
    title: source.title,
    description: source.description,
    embedUrl: youtubeEmbedUrl(source.youtubeId, { autoplay: true }),
    watchUrl: youtubeWatchUrl(source.youtubeId),
    instagramUrl: instagramUrl === undefined || instagramUrl === '' ? null : instagramUrl,
  };
}

export function playerModel(project: Project): PlayerModel {
  return playerModelFrom(project);
}
