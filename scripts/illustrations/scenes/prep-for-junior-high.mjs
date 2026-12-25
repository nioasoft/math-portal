import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, line, path, rect } from '../lib/svg.mjs';
import { leg, person } from '../lib/people.mjs';
import { backdrop, bubble, cloud } from '../lib/props.mjs';

/** Elementary topics are the bricks under the road to junior high. */
export const scene = (x) => {
  const brick = (px, y, w, col, inner) =>
    x.at(rect(-w / 2, -46, w, 92, 12, shade(col, -0.2)) + rect(-w / 2, -48, w, 86, 12, col) + rect(-w / 2 + 8, -42, w - 16, 9, 4.5, '#fff', { opacity: 0.35 }) + inner, { x: px, y });
  const m = (s, size = 40, w = 200) => x.math(0, 9, s, { size, fill: C.white, maxw: w });
  const win = (a, b) => rect(a, b, 40, 46, 5, '#cfeaff') + line(`M${a + 20},${b}V${b + 46}`, '#fff', 4);
  return (
    backdrop(x, { base: '#dcd6ff', blob: '#eeebff', blobAt: [800, 270], blobS: 1.15, glyphs: false }) +
    x.art(cloud('#fff', 0.9), { x: 720, y: 84, s: 0.85 }) + x.art(cloud('#fff', 0.8), { x: 1130, y: 120, s: 0.6 }) +
    // school
    x.art(
      rect(-190, -150, 380, 152, 6, '#ffb27a') + rect(-190, -150, 380, 14, 0, C.orangeDark) + rect(-74, -206, 148, 208, 6, '#ffc79c') + path('M-90,-200 L0,-262 L90,-200Z', C.orangeDark, { stroke: C.orangeDark, 'stroke-width': 8, 'stroke-linejoin': 'round' }) +
        line('M0,-264 V-326', C.navy, 6) + path('M3,-324 H58 L46,-306 L58,-288 H3Z', C.sky) + circle(0, -156, 25, C.white) + line('M0,-156 V-170 M0,-156 H10', C.navy, 5) + rect(-30, -84, 60, 86, 8, C.navy) + line('M0,-84 V0', '#4a6a92', 4) +
        [[-166, -112], [-112, -112], [72, -112], [126, -112]].map(([a, b]) => win(a, b)).join(''),
      { x: 966, y: 424, s: 0.98 },
    ) +
    // bricks
    brick(148, 470, 216, C.mint, x.frac(0, -2, 1, 2, { size: 34, fill: C.white })) + brick(382, 470, 236, C.sky, m(x.locale === 'de' ? '25 %' : '25%', 48)) + brick(640, 470, 264, C.grape, m('2 + 3 × 4', 44, 230)) + brick(906, 470, 252, C.coral, m('−5', 52)) + brick(1142, 470, 204, C.mint, '') +
    brick(60, 566, 220, C.coral, '') + brick(296, 566, 236, C.orange, m('12 − 5', 44)) + brick(556, 566, 268, C.mint, m('(2 + 3) × 4', 38, 236)) + brick(822, 566, 248, C.sky, m(`0${x.n.decimal}5`, 48)) + brick(1080, 566, 252, C.grape, '') +
    x.art(rect(-10, 612, 1220, 80, 0, '#8a7fc9')) +
    // student
    x.art(
      path('M-94,150 C-128,110 -128,250 -104,262 L-60,262 V96Z', C.coral) +
        person({
          style: 'curly', hair: HAIR.chestnut, skin: SKIN.tan, top: C.sun, expr: 'happy', look: [9, 0], tilt: 4, len: 226,
          legs: contact(0, 404, 90, 10) + leg([[-30, 224], [-60, 300], [-76, 366]], { color: C.navy, shoe: C.white, r: 14 }) + leg([[32, 224], [66, 300], [52, 380]], { color: C.navy, shoe: C.white }),
          arms: { l: { e: [-120, 180], h: [-58, 180] }, r: { e: [132, 180], h: [140, 98], hand: { kind: 'thumb', r: 10 } } },
        }) + line('M-50,92 Q-62,150 -54,224', C.coral, 16),
      { x: 604, y: 150, s: 0.68 },
    ) +
    x.at(bubble(286, 126, 178 * x.side, -14, C.white) + x.math(0, -10, 'x + 5 = 12', { size: 42, maxw: 240 }) + x.math(0, 40, 'x = 7', { size: 42, fill: C.orangeDark }), { x: 300, y: 330 }) +
    x.headline(64, 118, { size: 74, maxw: 440, accent: '#6d3fd0' })
  );
};
