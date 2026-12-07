import { describe, expect, it } from 'vitest';
import {
  YOUTUBE_ORIGIN,
  commandMessage,
  isPlayingMessage,
  listenMessage,
  shouldPlayBackground,
} from '../../src/lib/hero-video';
import { youtubeBackgroundUrl } from '../../src/lib/urls';

describe('hero background video', () => {
  it('plays only without reduced motion and without Save-Data', () => {
    expect(shouldPlayBackground({ reducedMotion: false, saveData: false })).toBe(true);
    expect(shouldPlayBackground({ reducedMotion: true, saveData: false })).toBe(false);
    expect(shouldPlayBackground({ reducedMotion: false, saveData: true })).toBe(false);
  });

  it('recognises both forms of the "playing" message from the embed', () => {
    const msg = (o: unknown) => JSON.stringify(o);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, msg({ event: 'onStateChange', info: 1 }))).toBe(true);
    expect(
      isPlayingMessage(YOUTUBE_ORIGIN, msg({ event: 'infoDelivery', info: { playerState: 1 } })),
    ).toBe(true);
  });

  it('ignores other states, other origins and malformed data', () => {
    const msg = (o: unknown) => JSON.stringify(o);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, msg({ event: 'onStateChange', info: 2 }))).toBe(false);
    expect(
      isPlayingMessage(YOUTUBE_ORIGIN, msg({ event: 'infoDelivery', info: { currentTime: 3 } })),
    ).toBe(false);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, msg({ event: 'infoDelivery', info: null }))).toBe(
      false,
    );
    expect(isPlayingMessage(YOUTUBE_ORIGIN, msg({ event: 'onReady' }))).toBe(false);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, msg(null))).toBe(false);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, msg(1))).toBe(false);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, '{not json')).toBe(false);
    expect(isPlayingMessage(YOUTUBE_ORIGIN, { event: 'onStateChange', info: 1 })).toBe(false);
    expect(isPlayingMessage('https://evil.example', msg({ event: 'onStateChange', info: 1 }))).toBe(
      false,
    );
  });

  it('builds the messages the page sends to the embed', () => {
    expect(JSON.parse(listenMessage)).toMatchObject({ event: 'listening' });
    expect(JSON.parse(commandMessage('pauseVideo'))).toEqual({
      event: 'command',
      func: 'pauseVideo',
      args: [],
    });
  });

  it('embeds a muted, looping, control-free video from the privacy-friendly domain', () => {
    const url = new URL(
      youtubeBackgroundUrl(
        { youtubeId: 'abcdefghijk', start: 5.7, end: 30 },
        'https://vantagelocus.in',
      ),
    );
    expect(url.origin).toBe(YOUTUBE_ORIGIN);
    expect(url.pathname).toBe('/embed/abcdefghijk');
    const p = url.searchParams;
    expect(p.get('mute')).toBe('1');
    expect(p.get('autoplay')).toBe('1');
    expect(p.get('loop')).toBe('1');
    expect(p.get('playlist')).toBe('abcdefghijk');
    expect(p.get('controls')).toBe('0');
    expect(p.get('enablejsapi')).toBe('1');
    expect(p.get('origin')).toBe('https://vantagelocus.in');
    expect(p.get('start')).toBe('5');
    expect(p.get('end')).toBe('30');
  });

  it('leaves out loop times that are not set, and rejects a bad id', () => {
    const p = new URL(youtubeBackgroundUrl({ youtubeId: 'abcdefghijk' }, 'https://x.in'))
      .searchParams;
    expect(p.has('start')).toBe(false);
    expect(p.has('end')).toBe(false);
    expect(() => youtubeBackgroundUrl({ youtubeId: 'bad' }, 'https://x.in')).toThrow(/YouTube id/);
  });
});
