export const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com';

/** The poster alone is the right choice for visitors who asked for less motion or less data. */
export function shouldPlayBackground(env: { reducedMotion: boolean; saveData: boolean }): boolean {
  return !env.reducedMotion && !env.saveData;
}

const PLAYING = 1;

/**
 * True when a postMessage from the YouTube embed says the video is playing. The embed sends JSON strings
 * such as {"event":"onStateChange","info":1} or {"event":"infoDelivery","info":{"playerState":1}}.
 */
export function isPlayingMessage(origin: string, data: unknown): boolean {
  if (origin !== YOUTUBE_ORIGIN || typeof data !== 'string') return false;
  let message: unknown;
  try {
    message = JSON.parse(data);
  } catch {
    return false;
  }
  if (typeof message !== 'object' || message === null) return false;
  const { event, info } = message as { event?: unknown; info?: unknown };
  if (event === 'onStateChange') return info === PLAYING;
  if (event === 'infoDelivery' && typeof info === 'object' && info !== null) {
    return (info as { playerState?: unknown }).playerState === PLAYING;
  }
  return false;
}

/** Messages the page sends to the embed: subscribe to its events, and pause or play it. */
export const listenMessage = JSON.stringify({ event: 'listening', id: 'hero', channel: 'widget' });
export function commandMessage(func: 'playVideo' | 'pauseVideo'): string {
  return JSON.stringify({ event: 'command', func, args: [] });
}
