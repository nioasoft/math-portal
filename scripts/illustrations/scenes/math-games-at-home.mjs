import { C, HAIR, SKIN } from '../lib/theme.mjs';
import { circle, contact, ellipse, line, path, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop } from '../lib/props.mjs';

const tag = (x, v, w = 64) => `<g filter="url(#lift2)">${rect(-w / 2, -22, w, 44, 10, C.white)}</g>` + x.math(0, 12, v, { size: 32, fill: C.orangeDark });
const milk = () => path('M-32,0 V-86 L-18,-116 H18 L32,-86 V0Z', C.white) + rect(-32, -66, 64, 40, 0, C.sky) + path('M-32,-86 L-18,-116 H18 L32,-86Z', '#dfeaf6') + rect(-20, -128, 40, 14, 4, C.sky) + circle(0, -46, 12, C.white) + path('M12,-86 H32 V0 H12Z', C.navyDeep, { opacity: 0.08 });
const bread = () => path('M-62,0 C-78,-8 -76,-58 -48,-60 C-30,-74 34,-74 50,-60 C78,-58 78,-8 62,0Z', '#d98d46') + path('M-56,-6 C-68,-14 -66,-50 -44,-52 C-26,-64 30,-64 46,-52 C66,-50 68,-14 56,-6Z', '#efb068') + line('M-26,-46 l12,22 M0,-50 l12,22 M26,-46 l12,22', '#d98d46', 6);
const fruit = () => [[-30, -20, C.coral], [30, -20, C.coral], [0, -26, '#e5484d'], [-14, -58, C.mint], [18, -58, C.coral]].map(([a, b, c]) => circle(a, b, 24, c) + ellipse(a - 8, b - 8, 5, 7, '#fff', { opacity: 0.4 }) + line(`M${a},${b - 22} q2,-8 7,-10`, '#6b4a2a', 4)).join('') + path('M-66,-22 H66 L54,8 H-54Z', '#c98a4d') + line('M-60,-8 H60', '#a96f38', 4);

/** Shopkeeper play: 12 + 8 + 18 = 38, paid with 50, change 12. */
export const scene = (x) => {
  const shelf = (y, items) => rect(690, y, 540, 14, 4, C.woodDark) + rect(690, y + 14, 540, 8, 0, C.navyDeep, { opacity: 0.08 }) + items;
  const jar = (a, y, c, h = 62, w = 46) => rect(a, y - h, w, h, 9, c) + rect(a + 5, y - h - 12, w - 10, 14, 4, C.navy) + rect(a, y - h * 0.68, w, h * 0.36, 0, '#fff', { opacity: 0.85 });
  return (
    backdrop(x, { base: '#d3f0d6', blob: '#e8f8ea', blobAt: [380, 420], blobS: 1.1 }) +
    x.art(rect(690, 0, 540, 560, 0, '#f6dcb8') + shelf(118, [C.coral, C.sky, C.sun, C.mint, C.grape, C.orange, C.sky].map((c, i) => jar(716 + i * 68, 118, c, 56 + (i % 3) * 12)).join('')) + shelf(262, [C.sun, C.orange, C.mint, C.coral, C.sky, C.grape, C.sun].map((c, i) => jar(716 + i * 68, 262, c, 50 + ((i + 1) % 3) * 12)).join('')) + shelf(400, '') + rect(690, 0, 540, 560, 0, '#f6dcb8', { opacity: 0.42 })) +
    x.art(person({ adult: true, style: 'short', hair: HAIR.brown, skin: SKIN.tan, beard: true, top: C.sky, collar: 'shirt', expr: 'smile', look: [9, 5], tilt: 4, len: 400, arms: { l: { e: [-150, 230], h: [-100, 300] }, r: { e: [168, 210], h: [214, 178], hand: { r: 60 } } } }), { x: 196, y: 312, s: 0.98 }) +
    x.art(person({ style: 'puffs', hair: HAIR.black, skin: SKIN.deep, tie: C.coral, top: C.sun, apron: C.orange, expr: 'joy', look: [-7, 3], tilt: -4, arms: { l: { e: [-130, 196], h: [-44, 252] }, r: { e: [130, 200], h: [62, 250] } } }), { x: 1010, y: 252, s: 1.02 }) +
    // counter
    x.art(rect(-20, 528, 1240, 170, 0, C.orange) + rect(-20, 516, 1240, 22, 0, C.woodLight) + rect(-20, 538, 1240, 10, 0, C.navyDeep, { opacity: 0.12 }) + Array.from({ length: 12 }, (_, i) => rect(-10 + i * 104, 556, 52, 130, 0, '#fff', { opacity: 0.12 })).join('')) +
    // bank note
    x.at(`<g filter="url(#lift2)">${rect(-58, -32, 116, 64, 8, '#7ccf8f')}</g>` + rect(-50, -24, 100, 48, 5, 'none', { stroke: '#e9fbee', 'stroke-width': 3 }) + x.math(0, 14, '50', { size: 38, fill: C.white }), { x: 420, y: 470, r: -10 }) +
    // goods
    x.art(contact(0, 2, 44) + milk(), { x: 446 + 70, y: 524 }) + x.art(contact(0, 8, 66) + fruit(), { x: 634, y: 516 }) + x.art(contact(0, 2, 70) + bread(), { x: 776, y: 524 }) +
    x.at(tag(x, '12'), { x: 516, y: 566, r: -3 }) + x.at(tag(x, '8', 52), { x: 634, y: 566, r: 3 }) + x.at(tag(x, '18'), { x: 776, y: 566, r: -2 }) +
    // register screen
    x.at(
      contact(0, 104, 150, 14) + path('M-124,34 H124 L142,104 H-142Z', C.navy) + rect(-142, 92, 284, 18, 6, C.navyDeep) + Array.from({ length: 12 }, (_, i) => rect(-92 + (i % 6) * 32, 46 + Math.floor(i / 6) * 21, 24, 15, 4, i === 5 || i === 11 ? C.orange : '#dfe8f2')).join('') +
        rect(-10, 14, 20, 26, 0, C.navyLight) + `<g filter="url(#lift)">${rect(-140, -72, 280, 92, 18, C.navy)}</g>` + rect(-128, -60, 256, 68, 10, '#eafff1') + x.math(0, -8, '50 − 38 = 12', { size: 42, maxw: 232, fill: '#1f6b3c' }),
      { x: 1000, y: 418 },
    ) +
    x.headline(64, 118, { size: 72, maxw: 580 })
  );
};
