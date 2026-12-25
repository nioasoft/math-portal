import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, ellipse, g, line, path, poly, rect } from '../lib/svg.mjs';
import { leg, person } from '../lib/people.mjs';
import { backdrop, cloud } from '../lib/props.mjs';

const ant = () => contact(0, 2, 26, 4) + line('M-10,-10 l-8,12 M0,-10 v12 M10,-10 l8,12 M20,-20 q8,-14 16,-14 M20,-20 q2,-14 8,-18', C.navyDeep, 3.5) + ellipse(-16, -14, 12, 9, '#7a3b2a') + ellipse(2, -13, 8, 6.5, '#8c4632') + circle(18, -17, 9, '#7a3b2a') + circle(21, -19, 2, '#fff');
const crayon = () => contact(0, 2, 60, 6) + g(rect(-52, -26, 88, 26, 5, C.coral) + rect(-40, -26, 60, 26, 0, shade(C.coral, 0.3)) + line('M-36,-20 v14 M16,-20 v14', C.coral, 4) + poly([[36, -24], [62, -13], [36, -2]], C.coral));
const car = (c = C.coral) => contact(0, 4, 58, 7) + path('M-54,-6 V-24 Q-54,-32 -44,-34 L-30,-54 Q-26,-60 -18,-60 H14 Q22,-60 26,-54 L36,-36 L50,-32 Q56,-30 56,-22 V-6Z', c) + path('M-24,-38 L-16,-52 H-2 V-38Z M4,-38 V-52 H14 L22,-38Z', '#d8efff') + circle(-28, -5, 12, C.navyDeep) + circle(-28, -5, 5, '#fff') + circle(32, -5, 12, C.navyDeep) + circle(32, -5, 5, '#fff');

/** Staircase mm → cm → m → km with the exact step factors. */
export const scene = (x) => {
  const [km, m, cm, mm] = x.copy.units;
  const steps = [
    { x: 40, w: 268, y: 566, c: C.mint, u: mm },
    { x: 308, w: 268, y: 480, c: C.sky, u: cm, eq: `1 ${cm} = 10 ${mm}` },
    { x: 576, w: 288, y: 382, c: C.grape, u: m, eq: `1 ${m} = 100 ${cm}` },
    { x: 864, w: 376, y: 276, c: C.orange, u: km, eq: `1 ${km} = ${x.num(1000)} ${m}` },
  ];
  return (
    backdrop(x, { base: '#cfeaff', blob: '#e6f5ff', blobAt: [700, 300], blobS: 1.2, glyphs: false }) +
    x.art(cloud('#fff', 0.9), { x: 760, y: 90, s: 0.8 }) +
    x.art(path('M850,276 L960,150 L1030,220 L1096,130 L1220,276Z', '#a9cfe6') + path('M960,150 L932,182 L952,178 L966,192 L984,174Z M1096,130 L1068,168 L1090,162 L1106,178 L1126,164Z', '#fff')) +
    x.art(steps.map((s) => rect(s.x, s.y, s.w + 400, 500, 0, s.c) + rect(s.x, s.y, s.w, 16, 0, shade(s.c, 0.35)) + rect(s.x, s.y, 14, 500, 0, C.navyDeep, { opacity: 0.1 })).join('')) +
    steps.map((s, i) => x.at(x.text(0, 0, s.u, { size: i ? 66 : 54, weight: 900, fill: C.white, maxw: s.w - 60 }), { x: s.x + (i === 3 ? 168 : s.w / 2), y: s.y + (i ? 92 : 76) - (x.locale === 'ar' ? 12 : 0) })).join('') +
    steps.slice(1).map((s, i) => x.at(rect(-(s.w - 34 - (i === 2 ? 70 : 0)) / 2, -27, s.w - 34 - (i === 2 ? 70 : 0), 54, 27, C.white, { opacity: 0.95 }) + x.text(0, 11, s.eq, { size: 31, fill: shade(s.c, -0.55), maxw: s.w - 66 - (i === 2 ? 60 : 0) }), { x: s.x + (i === 2 ? 168 : s.w / 2), y: s.y + 140 })).join('') +
    x.art(ant(), { x: 172, y: 564, s: 1.05 }) + x.art(crayon(), { x: 440, y: 478 }) + x.art(car(C.coral), { x: 960, y: 270, s: 1 }) +
    x.art(line('M1090,276 v-60', C.navy, 7) + rect(1052, 168, 78, 50, 8, C.white, { stroke: C.mint, 'stroke-width': 7 })) + x.at(x.math(0, 11, '1', { size: 32 }), { x: 1091, y: 193 }) +
    // child climbing, with a one-metre stick
    x.art(line('M88,100 V382', C.sun, 17, { 'stroke-linecap': 'butt' }) + Array.from({ length: 10 }, (_, i) => line(`M80,${112 + i * 28} h${i % 5 ? 8 : 14}`, C.navy, 3.5)).join('') +
      person({
        style: 'bob', hair: HAIR.black, skin: SKIN.light, top: C.sun, pattern: 'stripes', patternColor: C.orange, expr: 'happy', look: [8, -4], tilt: 4, len: 216,
        legs: contact(0, 392, 90, 10) + leg([[-30, 214], [-36, 296], [-34, 366]], { color: C.navy, shoe: C.coral }) + leg([[32, 214], [40, 296], [30, 366]], { color: C.navy, shoe: C.coral }),
        arms: { l: { e: [-124, 170], h: [-86, 224] }, r: { e: [118, 200], h: [88, 178] } },
      }), { x: 690, y: 126, s: 0.66 }) +
    x.headline(64, 124, { size: 76, maxw: 490 })
  );
};
