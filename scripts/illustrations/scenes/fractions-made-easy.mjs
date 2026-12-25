import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, g, line, path, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, chocolate, pizza, table } from '../lib/props.mjs';

const chefHat = path('M-46,-50 C-92,-62 -84,-122 -42,-114 C-30,-150 30,-150 42,-114 C84,-122 92,-62 46,-50Z', '#fff') + path('M-48,-58 H48 V-30 Q0,-42 -48,-30Z', '#f1ece2') + line('M-20,-66 V-88 M20,-66 V-88', '#e4dccd', 5);

/** Pizza in eighths (2/8 pulled out = 1/4), 12 chocolate squares in thirds, a half-full cup. */
export const scene = (x) => {
  const chip = (cx, cy, a, b, col) => circle(cx, cy, 43, col, { filter: 'url(#lift2)' }) + x.frac(cx, cy + 1, a, b, { size: 34, fill: C.white });
  const cupTop = -62;
  return (
    backdrop(x, { base: '#ffe3c2', blob: '#fff0dc', blobAt: [820, 250], blobS: 1.1 }) +
    x.art(rect(-150, 0, 300, 12, 6, C.woodDark) + g(rect(-24, -66, 48, 66, 10, C.sky) + rect(-28, -78, 56, 18, 6, C.navy), { x: -90 }) + g(rect(-24, -54, 48, 54, 10, C.mint) + rect(-28, -66, 56, 18, 6, C.navy), { x: -20 }) + g(rect(-24, -72, 48, 72, 10, C.coral) + rect(-28, -84, 56, 18, 6, C.navy), { x: 54 }), { x: 640, y: 150, s: 0.8 }) +
    x.art(person({ style: 'puffs', hair: HAIR.black, skin: SKIN.brown, tie: C.sun, top: C.sky, apron: C.white, expr: 'joy', tilt: -4, look: [-6, 5], hat: chefHat, arms: { l: { e: [-128, 180], h: [-104, 236], hand: { r: -30 } }, r: { e: [124, 190], h: [84, 262] } } }), { x: 1012, y: 226 }) +
    table(x.W, 440, x.H, '#8fb8a8') +
    x.at(
      contact(0, 176, 200, 18) + circle(0, 8, 196, C.woodDark) + circle(0, 0, 196, C.wood) + circle(0, 0, 182, C.woodLight) +
        pizza(170, 8, { out: x.rtl ? [6, 7] : [0, 1], pull: 34 }) +
        chip(x.rtl ? -112 : 112, -112, 1, 4, C.orangeDark) + chip(x.rtl ? 54 : -54, 62, 3, 4, C.navy),
      { x: 706, y: 440 },
    ) +
    x.at([-1, 0, 1].map((i) => g(contact(0, 50, 54, 10) + chocolate(2, 2, 50), { x: i * 122 }) + x.frac(i * 122, 98, 1, 3, { size: 34, fill: C.navyDeep })).join(''), { x: 254, y: 500 }) +
    x.art(
      contact(0, 66, 66) + path('M52,-40 C100,-46 100,34 50,30', 'none', { stroke: '#bcd6ea', 'stroke-width': 13 }) +
        path('M-56,-62 H58 L48,56 Q46,66 36,66 H-34 Q-44,66 -46,56Z', '#e9f5ff', { opacity: 0.92 }) + path('M-51,2 H53 L48,56 Q46,66 36,66 H-34 Q-44,66 -46,56Z', C.sun) + path('M-51,2 H53 L52,12 H-50Z', shade(C.sun, 0.45)) +
        line(`M-42,${cupTop + 26} H-26 M-40,2 H-18 M-38,34 H-24`, C.navy, 4.5),
      { x: 1010, y: 560 },
    ) +
    x.at(x.frac(0, 6, 1, 2, { size: 34 }), { x: 1020, y: 526 }) +
    x.headline(64, 128, { size: 82, maxw: 440 })
  );
};
