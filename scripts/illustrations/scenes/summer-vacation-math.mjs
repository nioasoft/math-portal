import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, ellipse, g, line, path, poly, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { cloud, paper, tick } from '../lib/props.mjs';

const shades = rect(-44, -12, 40, 28, 12, C.navyDeep) + rect(4, -12, 40, 28, 12, C.navyDeep) + line('M-6,-4 H6 M-44,-4 L-60,-8 M44,-4 L60,-8', C.navyDeep, 6) + line('M-36,-4 l12,0 M12,-4 l12,0', '#fff', 5, { opacity: 0.5 });

/** Beach day: a ten-minute timer, one short page, then ice cream. */
export const scene = (x) => {
  const scallop = Array.from({ length: 6 }, (_, i) => path(`M0,-190 L${-240 + i * 80},-20 q40,34 80,0Z`, i % 2 ? C.white : C.coral)).join('');
  const T = 78;
  const a = (60 * Math.PI) / 180; // ten minutes = 60° of the dial
  return (
    rect(0, 0, x.W, x.H, 0, '#bfe9ff') + x.art(circle(1080, 86, 210, '#fff3c4', { opacity: 0.55 }) + circle(1080, 86, 92, C.sun) + circle(1080, 86, 76, '#ffe36b')) +
    x.art(cloud('#fff', 0.9), { x: 760, y: 96, s: 0.9 }) +
    x.art(rect(0, 330, 1200, 140, 0, '#36b3d9') + path('M0,386 q50,-18 100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 V480 H0Z', '#59c7e6') + path('M0,434 q60,-22 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 V500 H0Z', '#d9f5fb') +
      path('M0,456 C260,420 520,470 760,446 S1100,440 1200,452 V680 H0Z', '#ffe2a8') + path('M0,560 C300,530 700,600 1200,548 V680 H0Z', '#ffd68c')) +
    x.art(g(path('M0,0 L0,-96 L70,-12Z', C.white) + path('M-4,0 L-4,-70 L-50,-8Z', C.orange) + path('M-62,2 H76 Q64,28 40,28 H-34 Q-56,26 -62,2Z', C.coral), { s: 0.62 }), { x: 560, y: 340 }) +
    // parasol
    x.art(contact(0, 0, 200, 14, 0.14) + line('M0,0 V-420', C.white, 13) + g(scallop + circle(0, -192, 11, C.coral), { y: -230 }), { x: 912, y: 590, r: 7 }) +
    // towel + child
    x.art(path('M-190,0 H190 L226,44 H-226Z', C.grape) + path('M-120,0 H-70 L-86,44 H-142Z M70,0 H120 L142,44 H86Z', shade(C.grape, 0.45)), { x: 880, y: 600 }) +
    x.art(
      person({ style: 'swoop', hair: HAIR.brown, skin: SKIN.warm, top: C.sky, pattern: 'stripes', expr: 'happy', look: [0, 0], tilt: -4, len: 262, hat: shades, arms: { l: { e: [-132, 200], h: [-112, 92], hand: { r: 0 } }, r: { e: [130, 206], h: [44, 238] } } }) +
        path('M-190,286 C-190,232 -90,232 0,262 C90,232 190,232 190,286 C170,322 60,312 0,292 C-60,312 -170,322 -190,286Z', C.orange) + path('M-116,296 q-60,-2 -64,20 q20,14 70,4Z M116,296 q60,-2 64,20 q-20,14 -70,4Z', SKIN.warm) +
        g(poly([[-20, 0], [20, 0], [0, 58]], '#e3a45c') + line('M-10,8 L8,34 M8,6 L-6,30', '#c98a4d', 3.5) + circle(-10, -10, 19, C.blush) + circle(12, -10, 19, '#fff3da') + circle(1, -30, 19, C.mint), { x: -116, y: 34 }),
      { x: 880, y: 318, s: 0.98 },
    ) +
    // timer
    x.at(
      contact(0, 104, 78, 12) + rect(-13, -T - 34, 26, 24, 5, C.navy) + rect(-22, -T - 42, 44, 15, 7, C.orange) + `<g filter="url(#lift)">${circle(0, 0, T + 14, C.orange)}</g>` + circle(0, 0, T, C.white) + path(`M0,0 V${-T + 6} A${T - 6},${T - 6} 0 0 1 ${((T - 6) * Math.sin(a)).toFixed(1)},${(-(T - 6) * Math.cos(a)).toFixed(1)}Z`, shade(C.orange, 0.45)) +
        Array.from({ length: 12 }, (_, i) => { const q = (i * Math.PI) / 6; return line(`M${(T * 0.86 * Math.sin(q)).toFixed(1)},${(-T * 0.86 * Math.cos(q)).toFixed(1)} L${(T * 0.75 * Math.sin(q)).toFixed(1)},${(-T * 0.75 * Math.cos(q)).toFixed(1)}`, C.navy, 4); }).join('') +
        x.math(0, 34, '10', { size: 54, fill: C.navy }),
      { x: 152, y: 502 },
    ) +
    // one short page
    x.at(paper(236, 270, { lines: 0 }) + ['7 × 8 = 56', '4 × 6 = 24', '9 × 3 = 27'].map((s, i) => x.math(-18, -66 + i * 66, s, { size: 32, maxw: 168 }) + `<g transform="translate(94 ${-77 + i * 66})">${tick(0.85)}</g>`).join(''), { x: 410, y: 490, r: -5 }) +
    x.art(ellipse(0, 0, 26, 9, '#e9b765', { opacity: 0.6 }) + star5(), { x: 600, y: 634 }) +
    x.headline(64, 122, { size: 76, maxw: 620 })
  );
};
function star5() {
  return path('M0,-34 L10,-12 L34,-10 L16,6 L22,28 L0,16 L-22,28 L-16,6 L-34,-10 L-10,-12Z', C.orange, { stroke: C.orange, 'stroke-width': 9, 'stroke-linejoin': 'round' }) + circle(0, 0, 3, '#fff') + circle(0, -16, 2.5, '#fff') + circle(12, -4, 2.5, '#fff') + circle(-12, -4, 2.5, '#fff');
}
