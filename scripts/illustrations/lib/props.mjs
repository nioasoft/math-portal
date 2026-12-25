/** Reusable text-free props. Each is drawn around a natural local origin. */
import { C, shade } from './theme.mjs';
import { circle, clip, contact, ellipse, g, line, path, poly, rect, roundRectPath } from './svg.mjs';

/** Full-bleed background with organic shapes, sparse maths glyphs and an optional floor. */
export function backdrop(ctx, { base, blob = shade(base, 0.45), blob2, floor, floorY = 540, glyphs = true, glyphColor = shade(base, -0.16), blobAt = [820, 300], blobS = 1 } = {}) {
  const { W, H } = ctx;
  const glyph = (k, x, y, s, r) => {
    const d = { plus: 'M-14,0H14M0,-14V14', times: 'M-10,-10L10,10M10,-10L-10,10', minus: 'M-13,0H13', eq: 'M-12,-6H12M-12,6H12' }[k];
    return g(line(d, glyphColor, 6), { x, y, s, r });
  };
  const inner =
    path('M-430,20 C-460,-170 -250,-330 -20,-300 C190,-330 440,-230 440,-10 C450,170 300,300 60,290 C-170,320 -400,220 -430,20Z', blob, { transform: `translate(${blobAt[0]} ${blobAt[1]}) scale(${blobS})` }) +
    (blob2 ? circle(90, H - 40, 210, blob2) + circle(W - 30, 40, 130, blob2) : '') +
    (glyphs
      ? [['plus', 1158, 52, 0.95, 0], ['times', 640, 34, 0.8, 0], ['minus', 1164, 330, 1, 20], ['times', 34, 330, 0.8, 10]].map((a) => glyph(...a)).join('')
      : '') +
    (floor ? path(`M0,${floorY} H${W} V${H} H0Z`, floor) + rect(0, floorY, W, 8, 0, shade(floor, 0.35)) : '');
  return rect(0, 0, W, H, 0, base) + g(inner, { x: ctx.rtl ? W : 0, sx: ctx.rtl ? -1 : 1, sy: 1 });
}

/** Table top seen slightly from above. */
export const table = (W, y, H, color = C.wood) =>
  rect(-20, y, W + 40, H - y + 20, 0, color) +
  rect(-20, y, W + 40, 14, 0, shade(color, 0.28)) +
  [0, 1, 2].map((i) => line(`M${80 + i * 420},${y + 52 + i * 22} h${180 + i * 40}`, shade(color, -0.12), 4, { opacity: 0.5 })).join('');

const PIPS = {
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  7: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, -0.5]],
  8: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, -0.5], [0, 0.5]],
  9: [[-1, -1], [1, -1], [-1, -0.34], [1, -0.34], [0, 0], [-1, 0.34], [1, 0.34], [-1, 1], [1, 1]],
};
const SUIT = {
  heart: 'M0,11 C-16,0 -11,-13 0,-5 C11,-13 16,0 0,11Z',
  diamond: 'M0,-13 L10,0 L0,13 L-10,0Z',
  spade: 'M0,-13 C5,-5 14,-1 11,6 C8,11 3,9 1.5,5 L4,12 H-4 L-1.5,5 C-3,9 -8,11 -11,6 C-14,-1 -5,-5 0,-13Z',
  club: 'M0,-12 a6,6 0 0 1 5,9 a6,6 0 1 1 -3.5,8.5 L4,12 H-4 L-1.5,5.5 A6,6 0 1 1 -5,-3 A6,6 0 0 1 0,-12Z',
};
/** Playing card 120×168 with the correct number of pips. */
export function playingCard(ctx, rank, suit) {
  const col = suit === 'heart' || suit === 'diamond' ? '#e5484d' : C.navy;
  const corner = ctx.math(-44, -52, rank, { size: 30, fill: col }) + path(SUIT[suit], col, { transform: 'translate(-44 -36) scale(.72)' });
  return (
    `<g filter="url(#lift)">${rect(-60, -84, 120, 168, 14, C.white)}</g>` +
    rect(-60, -84, 120, 168, 14, 'none', { stroke: '#e6ebf2', 'stroke-width': 2 }) +
    PIPS[rank].map(([x, y]) => path(SUIT[suit], col, { transform: `translate(${x * 19} ${y * 48}) scale(${y > 0 ? '1.05 -1.05' : '1.05'})` })).join('') +
    corner + g(corner, { r: 180 })
  );
}
export const cardBack = (color = C.grape) =>
  `<g filter="url(#lift2)">${rect(-60, -84, 120, 168, 14, C.white)}</g>` + rect(-52, -76, 104, 152, 9, color) +
  clip(roundRectPath(-52, -76, 104, 152, 9), Array.from({ length: 9 }, (_, i) => line(`M${-130 + i * 28},80 l160,-160 M${130 - i * 28},80 l-160,-160`, '#fff', 3, { opacity: 0.28 })).join('')) +
  circle(0, 0, 21, C.white) + line('M-9,0H9M0,-9V9', color, 6);

/** Speech bubble centred on (0,0). The tail tip is at (tx, ty): beside the bubble when |ty| < h/2, otherwise above or below it. */
export function bubble(w, h, tx, ty, fill = C.white) {
  let tail;
  if (Math.abs(ty) < h / 2) {
    const s = Math.sign(tx);
    const e = s * (w / 2 - 14);
    tail = `M${e},-20 Q${s * (w / 2 + 6)},-6 ${tx},${ty} Q${s * (w / 2 + 4)},${ty + 12} ${e},20Z`;
  } else {
    const v = Math.sign(ty);
    const e = v * (h / 2 - 6);
    const bx = Math.max(-w / 2 + 52, Math.min(w / 2 - 52, tx * 0.7));
    tail = `M${bx - 22},${e} Q${bx - 10},${v * (h / 2 + 14)} ${tx},${ty} Q${bx + 22},${v * (h / 2 + 12)} ${bx + 24},${e}Z`;
  }
  return `<g filter="url(#lift)">${rect(-w / 2, -h / 2, w, h, Math.min(h / 2, 34), fill)}${path(tail, fill)}</g>`;
}

/** Sheet of paper; `grid` adds exercise-book squares. */
export function paper(w, h, { grid = 0, holes = false, fill = C.paper, lines = 0, top = 0, fold = true, gridColor = '#dbe7f3' } = {}) {
  let inner = '';
  if (grid) {
    for (let x = -w / 2 + grid; x < w / 2; x += grid) inner += line(`M${x},${-h / 2}V${h / 2}`, gridColor, 2);
    for (let y = -h / 2 + grid; y < h / 2; y += grid) inner += line(`M${-w / 2},${y}H${w / 2}`, gridColor, 2);
  }
  if (lines) for (let y = -h / 2 + top; y < h / 2 - 12; y += lines) inner += line(`M${-w / 2 + 26},${y}H${w / 2 - 26}`, '#dbe7f3', 3);
  const d = roundRectPath(-w / 2, -h / 2, w, h, 16);
  return (
    `<g filter="url(#lift)">${path(d, fill)}</g>` + clip(d, inner) +
    (fold ? path(`M${w / 2 - 44},${h / 2} L${w / 2},${h / 2 - 44} L${w / 2 - 34},${h / 2 - 36}Z`, '#e8e2d6') : '') +
    (holes
      ? Array.from({ length: Math.floor(w / 46) }, (_, i) => {
          const x = -w / 2 + 34 + i * ((w - 68) / (Math.floor(w / 46) - 1));
          return circle(x, -h / 2 + 18, 7, '#d5dce6') + line(`M${x},${-h / 2 + 18}V${-h / 2 - 14}`, C.navyLight, 5);
        }).join('')
      : '')
  );
}

/** Pencil; tip at (0,0), pointing down-left at rotation 0 → straight down. */
export const pencil = (color = C.orange, len = 120) =>
  poly([[0, 0], [-10, -26], [10, -26]], '#f6d3a8') + poly([[0, 0], [-4, -10], [4, -10]], C.navy) +
  rect(-10, -26 - len, 20, len, 0, color) + rect(-10, -26 - len, 6.6, len, 0, shade(color, 0.28)) + rect(4, -26 - len, 6, len, 0, shade(color, -0.16)) +
  rect(-10, -38 - len, 20, 13, 0, '#c8d1dd') + rect(-10, -54 - len, 20, 18, 6, C.blush);

/** Pizza wedge sector path for slice i of n. */
const wedge = (r, i, n, rot = -90) => {
  const a0 = ((rot + (i * 360) / n) * Math.PI) / 180;
  const a1 = ((rot + ((i + 1) * 360) / n) * Math.PI) / 180;
  return `M0,0 L${(r * Math.cos(a0)).toFixed(2)},${(r * Math.sin(a0)).toFixed(2)} A${r},${r} 0 0 1 ${(r * Math.cos(a1)).toFixed(2)},${(r * Math.sin(a1)).toFixed(2)}Z`;
};
/** Pizza cut into n equal slices; `out` lists slices pulled out by `pull` px. */
export function pizza(r, n = 8, { out = [], pull = 40, hide = [] } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    if (hide.includes(i)) continue;
    const mid = ((-90 + ((i + 0.5) * 360) / n) * Math.PI) / 180;
    const k = out.includes(i) ? pull : 0;
    const at = (q, off) => [q * r * Math.cos(mid + off), q * r * Math.sin(mid + off)];
    const pep = [at(0.67, -0.17), at(0.44, 0.13), at(0.74, 0.2)];
    s += g(
      path(wedge(r, i, n), '#d98a3d') +
        path(wedge(r * 0.975, i, n), '#efab58') +
        path(wedge(r * 0.86, i, n), '#d9482f') +
        path(wedge(r * 0.82, i, n), '#ffd166') +
        clip(wedge(r * 0.82, i, n), circle(...at(0.5, 0.26), r * 0.12, '#ffe08c') + circle(...at(0.3, -0.2), r * 0.08, '#ffe08c')) +
        clip(
          wedge(r * 0.82, i, n),
          pep.slice(0, i % 2 ? 2 : 3).map(([x, y]) => circle(x, y, r * 0.082, '#d63c33') + circle(x - r * 0.02, y - r * 0.02, r * 0.05, '#ea6357')).join('') +
            ellipse(...at(0.55, 0.02), r * 0.055, r * 0.028, '#4aa35a', { transform: `rotate(${i * 47} ${at(0.55, 0.02)})` }) +
            ellipse(...at(0.25, 0.1), r * 0.04, r * 0.022, '#4aa35a', { transform: `rotate(${i * 31} ${at(0.25, 0.1)})` }),
        ) +
        path(wedge(r, i, n), 'none', { stroke: '#fff4dd', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
      { x: k * Math.cos(mid), y: k * Math.sin(mid) },
    );
  }
  return s;
}

/** Chocolate block of cols×rows squares, each `u` px. */
export function chocolate(cols, rows, u = 46) {
  const w = cols * u;
  const h = rows * u;
  let s = rect(-w / 2 - 5, -h / 2 + 3, w + 10, h + 10, 10, '#3d2115') + rect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 10, '#6b3a22');
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + c * u;
      const y = -h / 2 + r * u;
      s += rect(x + 3, y + 3, u - 6, u - 6, 6, '#8a4f2f') + rect(x + 8, y + 8, u - 16, u - 16, 4, '#7b4427') + line(`M${x + 8},${y + u - 12}V${y + 9}H${x + u - 12}`, '#a8683f', 3);
    }
  return s;
}

/** Analogue clock, radius r. */
export function clock(r, hour, minute, ring = C.orange) {
  const hand = (deg, len, w, col) => line(`M0,0 L${(len * Math.sin((deg * Math.PI) / 180)).toFixed(1)},${(-len * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`, col, w);
  return (
    `<g filter="url(#lift)">${circle(0, 0, r, ring)}</g>` + circle(0, 0, r * 0.84, C.white) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return line(`M${(r * 0.72 * Math.sin(a)).toFixed(1)},${(-r * 0.72 * Math.cos(a)).toFixed(1)} L${(r * (i % 3 ? 0.67 : 0.6) * Math.sin(a)).toFixed(1)},${(-r * (i % 3 ? 0.67 : 0.6) * Math.cos(a)).toFixed(1)}`, i % 3 ? '#b7c4d4' : C.navy, i % 3 ? 4 : 6);
    }).join('') +
    hand((hour % 12) * 30 + minute / 2, r * 0.42, 9, C.navy) + hand(minute * 6, r * 0.6, 6.5, C.orange) + circle(0, 0, 7, C.navy)
  );
}

export const plant = (pot = C.coral, leaf = '#4fae6a') =>
  contact(0, 4, 46) +
  [[-6, -150, -58, -120], [0, -190, 0, -100], [8, -160, 62, -120], [-4, -110, -76, -70], [6, -115, 78, -78]].map(([cx, cy, x, y], i) =>
    path(`M0,-58 C${cx - 26},${cy + 50} ${x - 22},${y - 34} ${x},${y - 52} C${x + 26},${y - 14} ${cx + 28},${cy + 70} 0,-58Z`, i % 2 ? leaf : shade(leaf, -0.18))).join('') +
  path('M-40,-66 H40 L31,0 H-31Z', pot) + rect(-46, -74, 92, 18, 6, shade(pot, 0.15)) + path('M12,-56 H38 L31,0 H14Z', C.navyDeep, { opacity: 0.1 });

export const lamp = (color = C.orange) =>
  contact(0, 2, 52) + rect(-44, -12, 88, 13, 6.5, C.navy) + line('M0,-12 L-34,-130 L44,-214', C.navy, 9) + circle(-34, -130, 9, C.navyLight) +
  path('M22,-246 L92,-196 C78,-150 40,-150 10,-178 C2,-200 8,-226 22,-246Z', color) + path('M10,-178 C40,-150 78,-150 92,-196Z', '#ffe9a8');

/** Stack of closed books, bottom centre at origin. */
export const books = (list = [[C.sky, 130], [C.orange, 112], [C.mint, 122]]) => {
  let y = 0;
  return contact(0, 2, 72) + list.map(([c, w], i) => {
    y -= 26;
    return g(rect(-w / 2, 0, w, 24, 5, c) + rect(-w / 2 + 12, 5, w - 12, 14, 2, '#fff8ea') + rect(-w / 2, 0, 16, 24, 5, shade(c, -0.18)), { y, x: i % 2 ? 6 : -4 });
  }).join('');
};

export const tick = (s = 1, color = C.mint) => g(line('M-12,1 L-3,11 L14,-11', color, 7), { s });
export const sparkle = (x, y, r, fill = C.sun) => path(`M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r}Z`, fill);

/** Isometric-ish toy block with a flat front; text is added by the scene. */
export const block = (s, color) =>
  poly([[-s / 2, -s / 2], [-s / 2 + s * 0.22, -s / 2 - s * 0.2], [s / 2 + s * 0.22, -s / 2 - s * 0.2], [s / 2, -s / 2]], shade(color, 0.35), { 'stroke-linejoin': 'round', stroke: shade(color, 0.35), 'stroke-width': 3 }) +
  poly([[s / 2, -s / 2], [s / 2 + s * 0.22, -s / 2 - s * 0.2], [s / 2 + s * 0.22, s / 2 - s * 0.2], [s / 2, s / 2]], shade(color, -0.22), { 'stroke-linejoin': 'round', stroke: shade(color, -0.22), 'stroke-width': 3 }) +
  rect(-s / 2, -s / 2, s, s, s * 0.1, color) + rect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8, s * 0.08, '#fff', { opacity: 0.16 });

/** Die showing `n` pips, front face only with depth. */
const DIE = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export const die = (n, s = 84, color = C.white, pip = C.navy) =>
  `<g filter="url(#lift)">${rect(-s / 2, -s / 2 + 5, s, s, s * 0.22, shade(color, -0.18))}</g>` + rect(-s / 2, -s / 2, s, s - 3, s * 0.22, color) +
  DIE[n].map(([x, y]) => circle(x * s * 0.25, y * s * 0.25, s * 0.09, pip)).join('');

export const cloud = (fill = '#fff', o = 1) =>
  g(circle(-46, 8, 30, fill) + circle(-12, -12, 42, fill) + circle(34, -2, 34, fill) + circle(64, 14, 22, fill) + rect(-72, 6, 156, 32, 16, fill), { o });

/** The brand calculator from public/logo.png, redrawn. Centred, ~180×250 before tilt. */
export function calculator({ tilt = -10, color = C.orange, wave = false } = {}) {
  const key = (x, y, w = 34, h = 34) => rect(x, y, w, h, 9, C.white);
  let keys = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (!(c === 3 && r > 0)) keys += key(-79 + c * 41.3, -8 + r * 43);
  return g(
    (wave ? line('M88,40 Q138,30 146,-22', shade(color, -0.12), 17) + circle(147, -28, 15, shade(color, -0.12)) + line('M-88,50 Q-128,66 -122,104', shade(color, -0.12), 17) + circle(-122, 108, 14, shade(color, -0.12)) : '') +
      rect(-100, -138, 200, 276, 36, shade(color, -0.2)) + rect(-100, -142, 200, 274, 36, color) +
      rect(-79, -119, 158, 92, 22, C.white) +
      line('M-46,-82 q12,-20 24,0 M22,-82 q12,-20 24,0', color, 8) + line('M-22,-60 Q0,-34 22,-60', color, 8) +
      keys + key(-79 + 3 * 41.3, -8 + 43, 34, 77),
    { r: tilt },
  );
}
/** Loose operator marks used beside the calculator in the logo. */
export const operators = (color = C.orange) =>
  line('M-34,0H34M0,-34V34', color, 20, { transform: 'translate(0 -130)' }) + line('M-26,0H30', color, 20, { transform: 'translate(70 -80) rotate(-3)' }) +
  line('M-22,-22L22,22M22,-22L-22,22', color, 20, { transform: 'translate(12 -8) rotate(-14)' }) +
  g(line('M-30,0H30', color, 20) + circle(0, -26, 11, color) + circle(0, 26, 11, color), { x: 36, y: 102, r: -2 });

export const magnifier = (r = 48, ring = C.navy) =>
  line(`M${r * 0.72},${r * 0.72} L${r * 1.75},${r * 1.75}`, C.orangeDark, 20) + circle(0, 0, r, '#dff0ff', { opacity: 0.55 }) + circle(0, 0, r, 'none', { stroke: ring, 'stroke-width': 11 }) +
  line(`M${-r * 0.55},${-r * 0.2} Q${-r * 0.45},${-r * 0.55} ${-r * 0.1},${-r * 0.62}`, '#fff', 7);

export const ball = (r = 40) => {
  const pent = (cx, cy, q, a0) => poly(Array.from({ length: 5 }, (_, i) => [cx + q * Math.cos(a0 + (i * 2 * Math.PI) / 5), cy + q * Math.sin(a0 + (i * 2 * Math.PI) / 5)].map((v) => +v.toFixed(1))), C.navy);
  const D = `M${-r},0a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0`;
  return path(D, '#fff') + clip(D, pent(0, 0, r * 0.36, -Math.PI / 2) + Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return pent(r * 0.98 * Math.cos(a), r * 0.98 * Math.sin(a), r * 0.34, a + Math.PI) + line(`M${(r * 0.36 * Math.cos(a)).toFixed(1)},${(r * 0.36 * Math.sin(a)).toFixed(1)} L${(r * 0.7 * Math.cos(a)).toFixed(1)},${(r * 0.7 * Math.sin(a)).toFixed(1)}`, C.navy, 3);
  }).join('') + ellipse(r * 0.2, r * 0.7, r, r * 0.6, C.navyDeep, { opacity: 0.1 })) + circle(0, 0, r, 'none', { stroke: '#d8dfe8', 'stroke-width': 2 });
};
