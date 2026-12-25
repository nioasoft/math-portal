import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { contact } from '../lib/svg.mjs';
import { person, star } from '../lib/people.mjs';
import { backdrop, bubble, cardBack, playingCard, table } from '../lib/props.mjs';

/** Two children play Multiplication War: 7×8 beats 6×9. */
export const scene = (x) =>
  backdrop(x, { base: '#cfeee0', blob: '#e4f7ee', blobAt: [600, 260], blobS: 1.15 }) +
  x.art(person({ style: 'curly', hair: HAIR.brown, skin: SKIN.tan, top: C.orange, pattern: 'stripes', expr: 'joy', tilt: 4, look: [8, 3], arms: { l: { e: [-128, 190], h: [-40, 262] }, r: { e: [128, 170], h: [112, 62], hand: { kind: 'open', r: 12 } } } }), { x: 190, y: 238 }) +
  x.art(person({ style: 'pony', hair: HAIR.ginger, skin: SKIN.light, top: C.grape, pattern: 'star', expr: 'wow', tilt: 4, look: [8, 6], arms: { l: { e: [-120, 200], h: [-28, 262] }, r: { e: [118, 196], h: [50, 250] } } }), { x: 1010, y: 248, s: 1 }) +
  table(x.W, 470, x.H, C.wood) +
  [[190, 0], [1010, 0]].map(([cx]) => x.art(contact(0, 0, 120, 12, 0.18), { x: cx, y: 478 })).join('') +
  x.at(playingCard(x, 7, 'heart'), { x: 376, y: 542, r: -7, s: 1.12 }) +
  x.at(playingCard(x, 8, 'spade'), { x: 520, y: 548, r: 5, s: 1.12 }) +
  x.at(playingCard(x, 6, 'club'), { x: 682, y: 548, r: -6, s: 1.12 }) +
  x.at(playingCard(x, 9, 'diamond'), { x: 826, y: 542, r: 6, s: 1.12 }) +
  x.art([0, 1, 2].map((i) => `<g transform="translate(${i * 4} ${-i * 6}) rotate(${-14 + i * 3})">${cardBack(C.sky)}</g>`).join(''), { x: 110, y: 590, s: 0.86 }) +
  x.art([0, 1, 2].map((i) => `<g transform="translate(${i * 4} ${-i * 6}) rotate(${10 + i * 3})">${cardBack(C.sky)}</g>`).join(''), { x: 1096, y: 592, s: 0.86 }) +
  x.at(bubble(262, 92, -160 * x.side, 14, C.white) + x.math(0, 17, '7 × 8 = 56', { size: 46, fill: C.orangeDark, maxw: 220 }) + star(118 * x.side, -44, 22, C.sun), { x: 456, y: 350 }) +
  x.at(bubble(238, 80, 148 * x.side, 12, shade(C.grape, 0.86)) + x.math(0, 14, '6 × 9 = 54', { size: 38, fill: C.navy, maxw: 200 }), { x: 768, y: 356 }) +
  x.headline(600, 108, { anchor: 'middle', size: 76, maxw: 520 });
