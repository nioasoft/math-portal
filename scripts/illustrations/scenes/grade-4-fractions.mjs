import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, g, line, path, rect } from '../lib/svg.mjs';
import { leg, person } from '../lib/people.mjs';
import { backdrop, cloud, sparkle } from '../lib/props.mjs';

/** A child leaps from the grade-3 ledge to grade 4, where 1/2 + 1/4 = 3/4. */
export const scene = (x) => {
  const R = 50;
  const pie = (cx, filled, col) => {
    const q = (i) => {
      const a = [[0, -R, R, 0], [R, 0, 0, R], [0, R, -R, 0], [-R, 0, 0, -R]][i];
      return `M${cx},0 l${a[0]},${a[1]} A${R},${R} 0 0 1 ${cx + a[2]},${a[3]}Z`;
    };
    return circle(cx, 0, R + 5, C.navy) + [0, 1, 2, 3].map((i) => path(q(i), i < filled.length ? filled[i] : '#eef3f9', { stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' })).join('') + (col ?? '');
  };
  const ledge = (w, h, col, top) =>
    path(`M0,0 H${w} V${h} H0Z`, col) + path(`M0,0 H${w} V${h} H${w - 46}Z`, C.navyDeep, { opacity: 0.08 }) + [[40, 70, 70], [150, 130, 90], [60, 190, 60]].map(([a, b, l]) => line(`M${a},${b} h${l}`, shade(col, -0.16), 9)).join('') +
    path(`M-14,-6 Q-14,-26 6,-26 H${w - 6} Q${w + 14},-26 ${w + 14},-6 Q${w + 10},20 ${w * 0.84},14 Q${w * 0.74},34 ${w * 0.6},14 Q${w * 0.46},38 ${w * 0.32},14 Q${w * 0.2},30 ${w * 0.12},12 Q-8,20 -14,-6Z`, top);
  const flag = (n, col) => line('M0,0 V-104', C.navy, 8) + path('M4,-102 H78 L62,-76 L78,-50 H4Z', col);
  const plus = (px, s) => x.math(px, 14, s, { size: 48 });
  return (
    backdrop(x, { base: '#c9ebff', blob: '#e3f5ff', blobAt: [640, 330], blobS: 1.15, glyphs: false }) +
    x.art(cloud('#fff', 0.9), { x: 420, y: 600, s: 1.5 }) + x.art(cloud('#fff', 0.8), { x: 700, y: 632, s: 1.2 }) + x.art(cloud('#fff', 0.85), { x: 1110, y: 60, s: 0.8 }) +
    x.art(ledge(300, 300, '#d79a63', C.mint), { x: -20, y: 506 }) + x.art(ledge(420, 320, '#e08a52', C.sun), { x: 800, y: 418 }) +
    x.art(flag(3, C.sky), { x: 84, y: 482 }) + x.at(x.math(0, 0, '3', { size: 38, fill: C.white }), { x: 118, y: 419 }) +
    x.art(flag(4, C.coral), { x: 1080, y: 394 }) + x.at(x.math(0, 0, '4', { size: 38, fill: C.white }), { x: 1114, y: 331 }) +
    x.art(line('M250,452 C330,330 430,268 520,262', C.white, 9, { 'stroke-dasharray': '3 22' })) +
    x.art(
      person({
        style: 'braids', hair: HAIR.black, skin: SKIN.brown, tie: C.sun, top: C.orange, pattern: 'heart', expr: 'joy', look: [9, -2], tilt: 6, len: 214,
        legs: leg([[-30, 206], [-96, 250], [-150, 212]], { color: C.navy, shoe: C.sun, r: 62 }) + leg([[32, 206], [106, 226], [128, 306]], { color: C.navy, shoe: C.sun, r: -18 }),
        arms: { l: { e: [-140, 130], h: [-152, 46], hand: { kind: 'open', r: -20 } }, r: { e: [136, 116], h: [166, 34], hand: { kind: 'open', r: 16 } } },
      }),
      { x: 640, y: 290, s: 0.86, r: 6 },
    ) +
    x.art(sparkle(812, 330, 18) + sparkle(520, 420, 14, C.white) + sparkle(780, 520, 12, C.white)) +
    x.at(
      `<g filter="url(#lift)">${rect(-222, -92, 444, 216, 28, C.white)}</g>` +
        g(pie(-140, [C.orange, C.orange]) + pie(0, [C.sky]) + pie(140, [C.orange, C.orange, C.sky]) + plus(-70, '+') + plus(70, '='), { y: -20 }) +
        x.frac(-140, 76, 1, 2, { size: 36, fill: C.orangeDark }) + x.frac(0, 76, 1, 4, { size: 36, fill: '#2f74dc' }) + x.frac(140, 76, 3, 4, { size: 36 }),
      { x: 930, y: 140 },
    ) +
    x.headline(64, 122, { size: 74, maxw: 480 })
  );
};
