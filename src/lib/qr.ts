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

/** Builds a single-path SVG: dark modules on a light tile with a four-module quiet zone. */
export function qrSvg(text: string, opts: { dark: string; light: string; label: string }): string {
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
    `<rect width="${String(total)}" height="${String(total)}" fill="${opts.light}"/>` +
    `<path fill="${opts.dark}" d="${d}"/></svg>`
  );
}
