import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, ellipse, g, line, path } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, block, plant, table } from '../lib/props.mjs';

const apple = (c) =>
  path('M0,-24 C-12,-34 -36,-28 -34,-2 C-33,20 -16,34 0,28 C16,34 33,20 34,-2 C36,-28 12,-34 0,-24Z', c) + ellipse(-17, -8, 6, 10, '#fff', { opacity: 0.35 }) +
  line('M0,-24 Q0,-36 6,-42', '#6b4a2a', 5) + path('M6,-36 Q22,-48 30,-34 Q16,-26 6,-36Z', C.mint);

/** A child is unsure how the numeral 5 and five apples belong together. */
export const scene = (x) =>
  backdrop(x, { base: '#e6dcfa', blob: '#f3edfd', blobAt: [860, 330], blobS: 1.1 }) +
  x.art(plant(C.orange), { x: 1130, y: 528, s: 1.05 }) +
  x.art(person({ adult: true, style: 'bun', hair: HAIR.black, skin: SKIN.brown, top: C.sun, collar: 'shirt', expr: 'smile', look: [-9, 6], tilt: -6, len: 400, glasses: C.navy, arms: { l: { e: [-170, 190], h: [-188, 262], hand: { r: -20 }, layer: 'front' } } }), { x: 968, y: 230 }) +
  x.art(person({ style: 'bob', hair: HAIR.chestnut, skin: SKIN.warm, top: C.sky, expr: 'puzzled', look: [-9, 5], tilt: -5, arms: { l: { e: [-128, 214], h: [-40, 78], hand: { r: 10 } }, r: { e: [112, 204], h: [10, 236] } } }), { x: 706, y: 322 }) +
  table(x.W, 540, x.H, '#d9a066') +
  x.at(contact(8, 66, 74) + block(124, C.orange) + x.math(0, 34, '5', { size: 96, fill: C.white }), { x: 148, y: 494 }) +
  x.art(
    contact(0, 50, 118) + [[-34, -34], [34, -34]].map(([a, b]) => g(apple(shade(C.coral, -0.06)), { x: a, y: b })).join('') + [[-68, 22], [0, 22], [68, 22]].map(([a, b]) => g(apple(C.coral), { x: a, y: b })).join(''),
    { x: 430, y: 510 },
  ) +
  x.art(line('M150,396 C190,316 370,312 424,418', C.grape, 7, { 'stroke-dasharray': '2 18' })) +
  x.at(circle(0, 0, 42, C.grape) + x.math(0, 20, '?', { size: 58, fill: C.white }), { x: 288, y: 342 }) +
  x.headline(64, 122, { size: 72, maxw: 540, accent: '#7a3fc9' });
