// Tiny SVG drawing helpers shared by every DuploStim! illustration.
// Everything is inline, dependency-free and crisp at any size.

const attrs = (extra = '') => (extra ? ` ${extra}` : '');

export const C = (cx, cy, r, fill, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${attrs(extra)}/>`;

export const E = (cx, cy, rx, ry, fill, extra = '') =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${attrs(extra)}/>`;

export const R = (x, y, w, h, rx, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${attrs(extra)}/>`;

export const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${attrs(extra)}/>`;

export const S = (d, stroke, width = 4, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${attrs(extra)}/>`;

export const L = (x1, y1, x2, y2, stroke, width = 4) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;

export const eyes = (x, y, gap = 8, r = 2.8, color = '#33272a') =>
  `${C(x - gap, y, r, color)}${C(x + gap, y, r, color)}${C(
    x - gap + r * 0.35,
    y - r * 0.35,
    r * 0.32,
    '#fff',
  )}${C(x + gap + r * 0.35, y - r * 0.35, r * 0.32, '#fff')}`;

export const smile = (x, y, width = 12, color = '#33272a', depth = 5, stroke = 3) =>
  S(`M${x - width / 2} ${y} Q${x} ${y + depth} ${x + width / 2} ${y}`, color, stroke);

export const cheeks = (x, y, gap = 17, color = '#ff8fa3') =>
  `${C(x - gap, y, 4.2, color, 'opacity=".55"')}${C(x + gap, y, 4.2, color, 'opacity=".55"')}`;

export const spark = (x, y, size = 7, fill = '#fff7d6') =>
  P(
    `M${x} ${y - size} l${size * 0.3} ${size * 0.7} ${size * 0.7} ${size * 0.3} -${size * 0.7} ${size * 0.3} -${size * 0.3} ${size * 0.7} -${size * 0.3} -${size * 0.7} -${size * 0.7} -${size * 0.3} ${size * 0.7} -${size * 0.3}z`,
    fill,
  );

export const iconFrame = (body, tint = '#ffe9d6', extra = '') =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${R(
    4,
    4,
    92,
    92,
    25,
    tint,
  )}${R(4, 4, 92, 92, 25, '#ffffff', 'opacity=".28"')}${body}${extra}</svg>`;

export const item = (id, es, en, body, tint) => ({
  id,
  label: { es, en },
  svg: iconFrame(body, tint),
});
