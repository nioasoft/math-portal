import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, g, line, path, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop } from '../lib/props.mjs';

/** 80 with 30% off: ten blocks of 8, three come off (24), 56 to pay. */
export const scene = (x) => {
  const u = 58;
  const seg = (i) => {
    const off = i >= 7;
    const px = i * u + (off ? 16 : 0);
    const py = off ? -12 : 0;
    return rect(px + 2, py - 32, u - 4, 64, 10, off ? '#fff' : C.mint, off ? { stroke: C.coral, 'stroke-width': 4, 'stroke-dasharray': '8 6' } : {}) + (off ? '' : rect(px + 2, py - 32, u - 4, 14, 7, '#fff', { opacity: 0.25 }));
  };
  const X0 = 64;
  const lab = Array.from({ length: 10 }, (_, i) => {
    const off = i >= 7;
    return x.at(x.math(0, 12, '8', { size: 32, fill: off ? C.coral : C.white }), { x: X0 + i * u + u / 2 + (off ? 16 : 0), y: 420 + (off ? -12 : 0) });
  }).join('');
  const brace = (a, b, y, col) => line(`M${a},${y} q0,15 14,15 H${(a + b) / 2 - 12} q12,0 12,13 q0,-13 12,-13 H${b - 14} q14,0 14,-15`, col, 5.5);
  return (
    backdrop(x, { base: '#ffd9d6', blob: '#ffece9', blobAt: [880, 330], blobS: 1.05 }) +
    // rail
    x.art(line('M650,96 H1190', C.navy, 11) + circle(650, 96, 11, C.navy)) +
    // shirt on hanger
    x.art(
      line('M0,-124 q0,-26 -16,-26 q-16,0 -14,-16 q2,-14 16,-14', C.navyLight, 7) + line('M0,-124 L-96,-78 M0,-124 L96,-78', C.woodDark, 11) +
        `<g filter="url(#lift)">${path('M-58,-104 Q0,-62 58,-104 L112,-84 L166,-6 L112,30 L96,6 V168 Q0,184 -96,168 V6 L-112,30 L-166,-6 L-112,-84Z', C.sky)}</g>` +
        path('M-58,-104 Q0,-62 58,-104', 'none', { stroke: shade(C.sky, -0.25), 'stroke-width': 11, 'stroke-linecap': 'round' }) + path('M96,6 V168 Q60,176 40,176 Q84,90 84,-20Z', C.navyDeep, { opacity: 0.1 }) + line('M-96,8 L-90,-26 M96,8 L90,-26', shade(C.sky, -0.25), 5) +
        path('M-10,-26 L-34,24 H-6 L-18,72 L38,8 H8 L24,-26Z', C.sun),
      { x: 804, y: 272 },
    ) +
    // price tag
    x.at(
      path('M-20,-104 C-30,-130 10,-140 6,-158', 'none', { stroke: C.navyLight, 'stroke-width': 4 }) + `<g filter="url(#lift)">${path('M-72,-70 L-30,-104 H30 L72,-70 V88 Q72,102 58,102 H-58 Q-72,102 -72,88Z', C.white)}</g>` + circle(0, -80, 9, '#ffd9d6', { stroke: '#c9d3df', 'stroke-width': 3 }) +
        x.math(0, -16, '80', { size: 44, fill: '#93a2b5' }) + line('M-34,-22 L34,-40', C.coral, 7) + x.math(0, 70, '56', { size: 78, fill: C.orangeDark }),
      { x: 880, y: 424, r: 6 },
    ) +
    x.at(circle(0, 0, 62, C.coral, { filter: 'url(#lift2)' }) + circle(0, 0, 53, 'none', { stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '6 7' }) + x.math(0, 14, x.locale === 'de' ? '−30 %' : '−30%', { size: 38, fill: C.white, maxw: 84 }), { x: 672, y: 190, r: -10 }) +
    // shopper
    x.art(
      person({ style: 'long', hair: HAIR.black, skin: SKIN.tan, top: C.orange, expr: 'happy', look: [-8, 4], tilt: -5, len: 262, bottom: C.navy, arms: { l: { e: [-136, 206], h: [-104, 116], hand: { kind: 'point', r: -46 } }, r: { e: [132, 214], h: [78, 292] } } }) +
        g(line('M-32,-44 q0,-44 32,-44 q32,0 32,44', C.navy, 7) + path('M-58,-48 H58 L66,84 H-66Z', C.grape) + path('M20,-48 H58 L66,84 H30Z', C.navyDeep, { opacity: 0.12 }) + circle(0, 20, 24, C.white) + line('M-9,20H9M0,11V29', C.grape, 6), { x: 82, y: 384 }),
      { x: 1064, y: 262, s: 0.98 },
    ) +
    x.art(Array.from({ length: 10 }, (_, i) => seg(i)).join(''), { x: X0, y: 420 }) + lab +
    x.art(brace(X0 + 2, X0 + 7 * u - 2, 468, shade(C.mint, -0.35)) + brace(X0 + 7 * u + 18, X0 + 10 * u + 14, 468, C.coral)) +
    x.at(x.math(0, 0, '56', { size: 68, fill: shade(C.mint, -0.42) }), { x: X0 + 3.5 * u, y: 566 }) +
    x.at(x.math(0, 0, '−24', { size: 56, fill: '#e0474c' }), { x: X0 + 8.5 * u + 12, y: 562 }) +
    x.headline(64, 130, { size: 78, maxw: 490 })
  );
};
