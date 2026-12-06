const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const INSTAGRAM_POST = /^https:\/\/www\.instagram\.com\/(?:reel|p)\/[A-Za-z0-9_-]+\/?$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isValidYoutubeId = (id: string): boolean => YOUTUBE_ID.test(id);
export const isValidInstagramPostUrl = (url: string): boolean => INSTAGRAM_POST.test(url);
export const isValidSlug = (slug: string): boolean => SLUG.test(slug);

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

export function mailtoHref(email: string): string {
  assert(EMAIL.test(email), `Invalid email address: ${email}`);
  return `mailto:${email}`;
}

export function youtubeEmbedUrl(id: string, opts: { autoplay?: boolean } = {}): string {
  assert(isValidYoutubeId(id), `Invalid YouTube id: ${id}`);
  const autoplay = opts.autoplay === true ? '&autoplay=1' : '';
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${autoplay}`;
}

export function youtubeWatchUrl(id: string): string {
  assert(isValidYoutubeId(id), `Invalid YouTube id: ${id}`);
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youtubeThumbnailUrl(id: string): string {
  assert(isValidYoutubeId(id), `Invalid YouTube id: ${id}`);
  return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
}

const HASH_PREFIX = '#work/';

export function projectHash(slug: string): string {
  assert(isValidSlug(slug), `Invalid slug: ${slug}`);
  return `${HASH_PREFIX}${slug}`;
}

/** Returns the slug from a `#work/<slug>` hash, or null if the hash is not a project link. */
export function parseProjectHash(hash: string): string | null {
  if (!hash.startsWith(HASH_PREFIX)) return null;
  const slug = decodeURIComponent(hash.slice(HASH_PREFIX.length));
  return isValidSlug(slug) ? slug : null;
}
