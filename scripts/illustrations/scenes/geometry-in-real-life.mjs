import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, g, line, path, poly, rect } from '../lib/svg.mjs';
import { leg, person } from '../lib/people.mjs';
import { backdrop, books, clock, cloud, magnifier, plant } from '../lib/props.mjs';

/** Living-room shape hunt: rectangle window, circle clock, triangle tent, 3 m × 2 m rug. */
export const scene = (x) => {
  const dash = { 'stroke-dasharray': '16 13' };
  // Rug corners in gentle perspective.
  const A = [96, 634], B = [508, 634], D = [150, 494], E = [470, 494];
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const cell = (i, j) => [lerp(lerp(D, E, i / 3), lerp(A, B, i / 3), j / 2), lerp(lerp(D, E, (i + 1) / 3), lerp(A, B, (i + 1) / 3), j / 2), lerp(lerp(D, E, (i + 1) / 3), lerp(A, B, (i + 1) / 3), (j + 1) / 2), lerp(lerp(D, E, i / 3), lerp(A, B, i / 3), (j + 1) / 2)];
  const label = (s, w = 96) => rect(-w / 2, -24, w, 48, 24, C.navy, { filter: 'url(#lift2)' }) + x.text(0, 10, s, { size: 29, fill: C.white, maxw: w - 20 });
  return (
    backdrop(x, { base: '#fde2c4', blob: '#fff0df', floor: '#e3b384', floorY: 470, blobAt: [760, 240], glyphs: false }) +
    x.art(rect(0, 452, 1200, 18, 0, '#fff7ea')) +
    // window
    x.art(
      `<g filter="url(#lift)">${rect(-122, -98, 244, 196, 10, C.white)}</g>` + rect(-106, -82, 212, 164, 4, '#a9d8ff') + g(cloud('#fff', 0.95), { x: 34, y: -28, s: 0.62 }) + path('M-106,82 V44 Q-50,8 10,46 Q60,18 106,40 V82Z', '#8bd08f') +
        rect(-5, -82, 10, 164, 0, C.white) + rect(-106, -5, 212, 10, 0, C.white) + rect(-136, 96, 272, 16, 6, '#f3e6d3') +
        rect(-138, -114, 276, 228, 20, 'none', { stroke: C.sky, 'stroke-width': 7, ...dash }),
      { x: 1018, y: 166 },
    ) +
    // clock (never mirrored)
    x.at(clock(58, 10, 10, C.coral) + circle(0, 0, 76, 'none', { stroke: C.coral, 'stroke-width': 7, ...dash }), { x: 738, y: 134 }) +
    // tent
    x.art(
      contact(0, 4, 140, 14) + poly([[0, -232], [-128, 0], [128, 0]], C.mint, { stroke: C.mint, 'stroke-width': 10, 'stroke-linejoin': 'round' }) + poly([[0, -232], [128, 0], [60, 0]], shade(C.mint, -0.16)) +
        poly([[0, -150], [-46, 0], [46, 0]], C.navy) + poly([[0, -150], [-46, 0], [-70, 0]], shade(C.mint, 0.4)) + line('M0,-232 L-12,-258 M0,-232 L12,-258', C.woodDark, 9) +
        [[-60, -60], [-84, -22], [-30, -120], [84, -34]].map(([a, b]) => circle(a, b, 7, '#fff', { opacity: 0.75 })).join('') +
        path('M0,-288 L-172,26 H172Z', 'none', { stroke: shade(C.mint, -0.38), 'stroke-width': 7, 'stroke-linejoin': 'round', ...dash }),
      { x: 1010, y: 588, s: 0.84 },
    ) +
    // rug 3 × 2
    x.art(
      path(`M${A} L${B} L${E} L${D}Z`, C.navyDeep, { opacity: 0.18, transform: 'translate(0 9)' }) +
        [0, 1, 2].flatMap((i) => [0, 1].map((j) => poly(cell(i, j), (i + j) % 2 ? shade(C.grape, 0.32) : C.grape, { stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' }))).join(''),
    ) +
    x.at(label(`3 ${x.copy.m}`), { x: 302, y: 634 }) + x.at(label(`2 ${x.copy.m}`), { x: 516, y: 556 }) +
    x.art(rect(-96, 0, 192, 12, 6, C.woodDark) + g(books([[C.sky, 96], [C.orange, 84]]), { x: -30, y: 0 }) + g(plant(C.coral), { x: 58, y: 0, s: 0.38 }), { x: 170, y: 366 }) +
    // explorer
    x.art(
      person({
        style: 'curly', hair: HAIR.black, skin: SKIN.deep, top: C.orange, pattern: 'star', expr: 'happy', look: [9, -2], tilt: 5, len: 226,
        legs: contact(0, 404, 96, 12) + leg([[-30, 226], [-40, 310], [-46, 380]], { color: C.navy, shoe: C.coral }) + leg([[32, 226], [52, 310], [40, 384]], { color: C.navy, shoe: C.coral }),
        arms: { l: { e: [-126, 172], h: [-88, 226] }, r: { e: [116, 180], h: [128, 84], hand: { r: 10 } } },
      }) + g(magnifier(42), { x: 172, y: 8, r: 62 }),
      { x: 660, y: 320, s: 0.74 },
    ) +
    x.headline(64, 120, { size: 74, maxw: 520 })
  );
};
