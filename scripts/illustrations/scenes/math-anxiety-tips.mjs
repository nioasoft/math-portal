import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, g, line, path, rect } from '../lib/svg.mjs';
import { person, star } from '../lib/people.mjs';
import { sparkle } from '../lib/props.mjs';

/** A tangle of worry becomes one calm line as the child breathes out. */
export const scene = (x) => {
  const scribble = 'M250,250 C120,250 90,120 220,110 C350,100 340,240 220,236 C110,230 130,90 260,98 C390,110 350,280 210,268 C90,250 140,130 250,150 C340,166 300,250 220,212 C170,186 220,140 268,176 C300,206 250,300 330,300';
  return (
    rect(0, 0, x.W, x.H, 0, '#dfe3f3') +
    x.art(path('M420,-20 C330,160 560,330 430,700 H1220 V-20Z', '#ffeccf') + path('M560,-20 C480,200 700,380 600,700 H1220 V-20Z', '#fff6e6') + circle(1130, 60, 150, '#ffe1a6', { opacity: 0.7 })) +
    x.art(
      `<g opacity=".9">${line(scribble, '#7d86ad', 8)}</g>` +
        [['M96,330 l18,30 l-22,4 l20,34', 0], ['M372,92 l16,-26', 0], ['M92,96 l-22,-22', 0], ['M60,200 h-26', 0]].map(([d]) => line(d, '#9aa3c6', 8)).join('') +
        // the released line
        line('M330,300 C420,300 300,470 410,520 M610,470 C700,420 720,560 800,520 S900,420 980,470 S1080,540 1150,470', C.orange, 9),
    ) +
    x.at(x.math(0, 0, '?', { size: 70, fill: '#8f98be' }), { x: 122, y: 318, r: -14 }) + x.at(x.math(0, 0, '×', { size: 58, fill: '#a7afcf' }), { x: 402, y: 214, r: 10 }) +
    x.art(contact(0, 0, 210, 20), { x: 500, y: 640 }) +
    // cross-legged legs
    x.art(
      path('M-190,300 C-210,240 -90,236 0,262 C90,236 210,240 190,300 C170,340 60,330 0,312 C-60,330 -170,340 -190,300Z', C.navy, { transform: 'translate(500 318)' }) +
        g(path('M-60,302 C-20,284 60,292 120,318 C132,332 116,342 96,340 L-40,326Z', shade(C.navy, 0.14)) + path('M108,310 q34,2 34,20 q-4,14 -44,10Z', C.white) + path('M-108,312 q-34,2 -34,20 q4,12 44,8Z', C.white), { x: 500, y: 318 }) +
        g(person({ style: 'long', hair: HAIR.chestnut, skin: SKIN.light, top: C.mint, pattern: 'stripes', expr: 'calm', tilt: 0, len: 282, arms: { l: { e: [-132, 206], h: [-24, 176], hand: { r: 30 } }, r: { e: [132, 226], h: [24, 206], hand: { r: -30 } } } }), { x: 500, y: 330 }),
    ) +
    x.art([[720, 506], [818, 508], [902, 452], [998, 478], [1090, 504]].map(([a, b], i) => circle(a, b - 4, 33, C.white, { filter: 'url(#lift2)' }) + star(a, b - 4, 17, i < 4 ? C.sun : '#e4e7ee')).join('')) +
    x.art(sparkle(700, 330, 14) + sparkle(1126, 372, 18, C.orange) + sparkle(650, 96, 12, C.orange)) +
    x.headline(678, 200, { size: 74, maxw: 470 })
  );
};
