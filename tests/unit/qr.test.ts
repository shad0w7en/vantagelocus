import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import { qrMatrix, qrSvg } from '../../src/lib/qr';
import { SITE } from '../../src/lib/site';

/** Rasterises the matrix with the same quiet zone as the SVG so a real decoder can read it. */
function raster(text: string, scale = 8, quiet = 4) {
  const { size, isDark } = qrMatrix(text);
  const px = (size + quiet * 2) * scale;
  const data = new Uint8ClampedArray(px * px * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isDark(x, y)) continue;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = (((y + quiet) * scale + dy) * px + (x + quiet) * scale + dx) * 4;
          data[i] = data[i + 1] = data[i + 2] = 0;
        }
      }
    }
  }
  return { data, width: px, height: px };
}

describe('Instagram QR code', () => {
  it('decodes to exactly the Instagram profile url', () => {
    const img = raster(SITE.instagram.url);
    const result = jsQR(img.data, img.width, img.height);
    expect(result?.data).toBe('https://www.instagram.com/vantage_locus/');
  });
  it('is not accidentally a different url', () => {
    const img = raster('https://example.com/');
    expect(jsQR(img.data, img.width, img.height)?.data).not.toBe(SITE.instagram.url);
  });
  it('renders an accessible single-path SVG with a four-module quiet zone', () => {
    const svg = qrSvg(SITE.instagram.url, { fg: '#0e232d', bg: '#f3efe8', label: 'QR code' });
    const { size } = qrMatrix(SITE.instagram.url);
    expect(svg).toContain(`viewBox="0 0 ${String(size + 8)} ${String(size + 8)}"`);
    expect(svg).toContain('role="img"');
    expect(svg).toContain('aria-label="QR code"');
    expect(svg.match(/<path/g)).toHaveLength(1);
  });
  /** Paints the SVG path as `fg` on a `bg` field, the way it appears on the page. */
  function paint(svg: string, fg: number, bg: number) {
    const total = Number(/viewBox="0 0 (\d+) /.exec(svg)?.[1]);
    const scale = 8;
    const px = total * scale;
    const data = new Uint8ClampedArray(px * px * 4).fill(255);
    for (let i = 0; i < data.length; i += 4) data[i] = data[i + 1] = data[i + 2] = bg;
    const d = /d="([^"]+)"/.exec(svg)?.[1] ?? '';
    for (const m of d.matchAll(/M(\d+) (\d+)h(\d+)v1/g)) {
      const [x, y, w] = [Number(m[1]), Number(m[2]), Number(m[3])];
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < w * scale; dx++) {
          const i = ((y * scale + dy) * px + x * scale + dx) * 4;
          data[i] = data[i + 1] = data[i + 2] = fg;
        }
      }
    }
    return { data, px };
  }
  it('the SVG itself decodes as dark modules on light (Day theme)', () => {
    const svg = qrSvg(SITE.instagram.url, { fg: 'currentColor', label: 'x' });
    const { data, px } = paint(svg, 0x13, 0xf3);
    expect(jsQR(data, px, px, { inversionAttempts: 'dontInvert' })?.data).toBe(
      'https://www.instagram.com/vantage_locus/',
    );
  });
  it('the SVG also decodes as light modules on dark (Night themes)', () => {
    const svg = qrSvg(SITE.instagram.url, { fg: 'currentColor', label: 'x' });
    const { data, px } = paint(svg, 0xff, 0x0e);
    // jsQR's 'onlyInvert' mode is broken (it never builds the inverted image), so: the plain pass
    // must fail, proving the code really is light on dark, and the inverted pass must succeed.
    expect(jsQR(data, px, px, { inversionAttempts: 'dontInvert' })).toBeNull();
    expect(jsQR(data, px, px, { inversionAttempts: 'attemptBoth' })?.data).toBe(
      'https://www.instagram.com/vantage_locus/',
    );
  });
  it('has a transparent tile unless a background is asked for', () => {
    expect(qrSvg(SITE.instagram.url, { fg: 'currentColor', label: 'x' })).not.toContain('<rect');
    expect(qrSvg(SITE.instagram.url, { fg: '#000', bg: '#fff', label: 'x' })).toContain('<rect');
  });
  it('draws exactly the dark modules', () => {
    const { size, isDark } = qrMatrix(SITE.instagram.url);
    const svg = qrSvg(SITE.instagram.url, { fg: '#000000', label: 'x' });
    const d = /d="([^"]+)"/.exec(svg)?.[1] ?? '';
    let drawn = 0;
    for (const m of d.matchAll(/h(\d+)v1/g)) drawn += Number(m[1]);
    let dark = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (isDark(x, y)) dark++;
    expect(drawn).toBe(dark);
  });
});
