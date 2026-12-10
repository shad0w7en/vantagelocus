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

export interface BackgroundVideo {
  youtubeId: string;
  /** Seconds into the video where the loop starts and ends. */
  start?: number | undefined;
  end?: number | undefined;
}

/**
 * A muted, looping, control-free embed for the hero background. `enablejsapi` and `origin` let the page
 * hear when playback starts, so the poster stays until the video is really playing.
 */
export function youtubeBackgroundUrl(video: BackgroundVideo, origin: string): string {
  const { youtubeId: id, start, end } = video;
  assert(isValidYoutubeId(id), `Invalid YouTube id: ${id}`);
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: id,
    controls: '0',
    disablekb: '1',
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
    iv_load_policy: '3',
    fs: '0',
    enablejsapi: '1',
    origin,
  });
  if (start !== undefined) params.set('start', String(Math.floor(start)));
  if (end !== undefined) params.set('end', String(Math.floor(end)));
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function youtubeWatchUrl(id: string): string {
  assert(isValidYoutubeId(id), `Invalid YouTube id: ${id}`);
  return `https://www.youtube.com/watch?v=${id}`;
}

const HASH_PREFIX = '#work/';

export function projectHash(slug: string): string {
  assert(isValidSlug(slug), `Invalid slug: ${slug}`);
  return `${HASH_PREFIX}${slug}`;
}

/** Returns the slug from a `#work/<slug>` hash, or null if the hash is not a project link. */
export function parseProjectHash(hash: string): string | null {
  if (!hash.startsWith(HASH_PREFIX)) return null;
  // No decoding: a valid slug has no escapes, and a malformed escape would throw.
  const slug = hash.slice(HASH_PREFIX.length);
  return isValidSlug(slug) ? slug : null;
}
