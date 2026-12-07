import QRCode from 'qrcode';

export interface QrMatrix {
  size: number;
  isDark: (x: number, y: number) => boolean;
}

export function qrMatrix(text: string): QrMatrix {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  return { size, isDark: (x, y) => data[y * size + x] === 1 };
}

/**
 * Builds a single-path SVG with a four-module quiet zone. The modules are drawn in `fg`; the tile is
 * filled with `bg`, or left transparent when `bg` is omitted. With `fg: 'currentColor'` and no `bg` the
 * code takes the text colour of its theme: light on the dark themes, dark on the Day theme.
 */
export function qrSvg(text: string, opts: { fg: string; bg?: string; label: string }): string {
  const { size, isDark } = qrMatrix(text);
  const quiet = 4;
  const total = size + quiet * 2;
  let d = '';
  for (let y = 0; y < size; y++) {
    let x = 0;
    while (x < size) {
      if (!isDark(x, y)) {
        x++;
        continue;
      }
      const start = x;
      while (x < size && isDark(x, y)) x++;
      d += `M${String(start + quiet)} ${String(y + quiet)}h${String(x - start)}v1h-${String(x - start)}z`;
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(total)} ${String(total)}" role="img" aria-label="${opts.label}" shape-rendering="crispEdges">` +
    (opts.bg
      ? `<rect width="${String(total)}" height="${String(total)}" fill="${opts.bg}"/>`
      : '') +
    `<path fill="${opts.fg}" d="${d}"/></svg>`
  );
}
