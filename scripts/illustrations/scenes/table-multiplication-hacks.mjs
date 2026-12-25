import { C, SKIN, shade } from '../lib/theme.mjs';
import { circle, g, line, path, rect } from '../lib/svg.mjs';
import { backdrop } from '../lib/props.mjs';

/**
 * Backs of both hands as the child sees them. Fingers count 1–10 from the left:
 * the fourth (left index) is folded, leaving 3 tens and 6 ones, so 9 × 4 = 36.
 * Counting starts on the left in every locale, so nothing here is mirrored.
 */
const FINGERS = [
  // left hand, local coords around the palm centre: [base x, base y, tip x, tip y, width]
  { n: 1, b: [-74, -34], t: [-116, -142], w: 40 },
  { n: 2, b: [-38, -62], t: [-58, -206], w: 45 },
  { n: 3, b: [4, -70], t: [2, -232], w: 47 },
  { n: 4, b: [48, -62], t: [64, -206], w: 46 },
  { n: 5, b: [70, 34], t: [150, -52], w: 48 },
];

function handBack(skin, folded, sleeve) {
  const d = shade(skin, -0.2);
  const finger = ({ b, t, w }) =>
    line(`M${b} L${t}`, d, w + 5, { opacity: 0.35, transform: 'translate(3 4)' }) + line(`M${b} L${t}`, skin, w) +
    g(rect(-w * 0.27, -w * 0.3, w * 0.54, w * 0.52, w * 0.2, '#ffe9dc') + rect(-w * 0.27, -w * 0.3, w * 0.54, w * 0.16, w * 0.08, '#fff', { opacity: 0.7 }), { x: t[0], y: t[1], r: (Math.atan2(t[0] - b[0], b[1] - t[1]) * 180) / Math.PI }) +
    g(line('M-9,0 q9,5 18,0 M-7,8 q7,4 14,0', d, 3), { x: (b[0] + t[0]) / 2, y: (b[1] + t[1]) / 2, r: (Math.atan2(t[0] - b[0], b[1] - t[1]) * 180) / Math.PI });
  const stub = ({ b, w }) => line(`M${b} L${b[0] + 3},${b[1] - 34}`, d, w + 5, { opacity: 0.4 }) + line(`M${b} L${b[0] + 3},${b[1] - 34}`, skin, w) + line(`M${b[0] - 11},${b[1] - 34} q14,-11 28,0`, d, 4);
  return (
    path('M-70,96 L-58,330 H62 L66,96Z', skin) + rect(-84, 176, 170, 200, 22, sleeve) + rect(-90, 164, 182, 34, 17, shade(sleeve, 0.25)) +
    FINGERS.map((f) => (f.n === folded ? '' : finger(f))).join('') +
    FINGERS.filter((f) => f.n === folded).map(stub).join('') +
    path('M-96,-30 C-92,-78 -40,-84 0,-84 C44,-86 76,-76 78,-34 L92,20 C96,70 80,118 58,140 H-62 C-90,110 -98,30 -96,-30Z', skin) +
    line('M-52,-40 q10,-8 20,0 M-8,-48 q10,-8 20,0', d, 3.5, { opacity: 0.6 }) + line('M52,64 Q62,40 88,30', d, 4, { opacity: 0.45 })
  );
}

export const scene = (x) => {
  const LX = 380;
  const RX = 820;
  const Y = 492;
  const S = 0.93;
  const TENS = C.navy;
  const ONES = '#2f74dc';
  const skin = SKIN.warm;
  const num = (n, px, py, col) => circle(px, py, 22, col, { filter: 'url(#lift2)' }) + x.math(px, py + 9, n, { size: 26, fill: C.white });
  const above = (f, dir) => [(f.t[0] + (f.t[0] - f.b[0]) * 0.3) * S * dir, (f.t[1] - (f.n === 5 ? 44 : 48)) * S];
  const labels =
    FINGERS.filter((f) => f.n !== 4).map((f) => { const [a, b] = above(f, 1); return num(f.n, LX + a, Y + b, f.n < 4 ? TENS : ONES); }).join('') +
    FINGERS.map((f) => { const [a, b] = above(f, -1); return num(11 - f.n, RX + a, Y + b, ONES); }).join('');
  const chip = (cx, cy, s, col, w) => rect(cx - w / 2, cy - 31, w, 62, 31, col, { filter: 'url(#lift2)' }) + x.text(cx, cy + 12, s, { size: 35, fill: C.white, maxw: w - 36 });
  return (
    backdrop(x, { base: '#d7e6ff', blob: '#e9f1ff', blobAt: [600, 420], blobS: 1.25 }) +
    g(handBack(skin, 4, C.orange), { x: LX, y: Y, s: S }) + g(handBack(skin, 0, C.orange), { x: RX, y: Y, sx: -S, sy: S }) + labels +
    // where the fourth finger was, and the fold
    line(`M${LX + 41},${Y - 92} L${LX + 47},${Y - 180} q4,-22 22,-18 q18,4 14,26 L${LX + 70},${Y - 90}`, C.orange, 5, { 'stroke-dasharray': '3 11' }) + num(4, LX + 72, Y - 232, C.orangeDark) +
    chip(374, 620, x.copy.tens, TENS, 236) + chip(826, 620, x.copy.ones, ONES, 236) +
    x.at(`<g filter="url(#lift)">${rect(-190, -56, 380, 112, 32, C.white)}</g>` + x.math(-34, 22, '9 × 4 =', { size: 60 }) + x.math(118, 22, '36', { size: 66, fill: C.orangeDark }), { x: 952, y: 120 }) +
    x.headline(64, 108, { size: 66, maxw: 620 })
  );
};
