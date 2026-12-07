import {
  YOUTUBE_ORIGIN,
  commandMessage,
  isPlayingMessage,
  listenMessage,
  shouldPlayBackground,
} from '../lib/hero-video';
import { youtubeBackgroundUrl } from '../lib/urls';

const REVEAL_DELAY_MS = 3500;

const hero = document.querySelector<HTMLElement>('#top[data-video-id]');
const holder = hero?.querySelector<HTMLElement>('[data-hero-video]');

function optionalNumber(value: string | undefined): number | undefined {
  return value === undefined || value === '' ? undefined : Number(value);
}

function start(): void {
  if (!hero || !holder) return;
  const youtubeId = hero.dataset['videoId'] ?? '';
  const frame = document.createElement('iframe');
  frame.src = youtubeBackgroundUrl(
    {
      youtubeId,
      start: optionalNumber(hero.dataset['videoStart']),
      end: optionalNumber(hero.dataset['videoEnd']),
    },
    window.location.origin,
  );
  frame.title = 'Background video';
  frame.tabIndex = -1;
  frame.allow = 'autoplay; encrypted-media';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';

  const send = (message: string): void => frame.contentWindow?.postMessage(message, YOUTUBE_ORIGIN);

  // YouTube shows a pause icon for about three seconds after playback starts, so the poster stays
  // up a little longer and the video fades in once that has gone.
  let revealed = false;
  window.addEventListener('message', (event) => {
    if (revealed || event.source !== frame.contentWindow) return;
    if (!isPlayingMessage(event.origin, event.data)) return;
    revealed = true;
    setTimeout(() => {
      hero.setAttribute('data-playing', '');
    }, REVEAL_DELAY_MS);
  });
  frame.addEventListener('load', () => {
    send(listenMessage);
  });
  // Pause while the hero is off screen, so the video does not use the visitor's CPU and data for nothing.
  // Resume only what this script paused: an unneeded playVideo makes YouTube flash its pause icon.
  let pausedHere = false;
  new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) {
      send(commandMessage('pauseVideo'));
      pausedHere = true;
    } else if (pausedHere) {
      send(commandMessage('playVideo'));
      pausedHere = false;
    }
  }).observe(hero);

  holder.replaceChildren(frame);
}

const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
const play = shouldPlayBackground({
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  saveData: connection?.saveData === true,
});

// The poster is what the visitor sees first; YouTube loads only after the page itself has finished.
if (hero && holder && play) {
  const later = (): void => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 2000 });
    else setTimeout(start, 200);
  };
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}
