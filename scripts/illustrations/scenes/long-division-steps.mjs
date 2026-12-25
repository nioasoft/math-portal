import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, g, line, path, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, paper, pencil } from '../lib/props.mjs';

const COL = { div: C.orangeDark, mul: '#2f74dc', sub: '#8a45d6', down: '#2f9e55' };

/**
 * 752 ÷ 4 = 188 written the way each country writes it:
 *  he  quotient on a bar over the dividend, ":4" beside it
 *  de  752 : 4 = 188 on one line, work beneath
 *  ru  the corner ("уголок"), quotient under the divisor
 *  en/ar/es/zh  divisor outside the bracket, quotient on top
 */
function working(x) {
  const mode = { he: 'bar', de: 'inline', ru: 'corner' }[x.locale] ?? 'bracket';
  const u = mode === 'inline' ? 47 : 56;
  const size = u * (mode === 'inline' ? 0.98 : 0.87);
  const v = 53;
  const digit = (c, r, s, fill = C.navy) => x.math(c * u, r * v, s, { size, fill });
  const rule = (c0, c1, r) => line(`M${(c0 - 0.42) * u},${r * v + 10} H${(c1 + 0.42) * u}`, C.navy, 5);
  const minus = (c, r) => digit(c, mode === 'corner' ? r - 0.48 : r, '−', COL.mul);
  const work =
    minus(-1, 1) + digit(0, 1, '4', COL.mul) + rule(-0.05, 0.05, 1) +
    digit(0, 2, '3', COL.sub) + digit(1, 2, '5', COL.down) +
    minus(-1, 3) + digit(0, 3, '3', COL.mul) + digit(1, 3, '2', COL.mul) + rule(0, 1, 3) +
    digit(1, 4, '3', COL.sub) + digit(2, 4, '2', COL.down) +
    minus(0, 5) + digit(1, 5, '3', COL.mul) + digit(2, 5, '2', COL.mul) + rule(1, 2, 5) +
    digit(2, 6, '0', COL.sub);
  const arrow = (c, r1) => {
    const y1 = r1 * v - size * 0.86;
    return line(`M${c * u},${14} V${y1} M${c * u - 8},${y1 - 10} L${c * u},${y1} L${c * u + 8},${y1 - 10}`, COL.down, 4, { opacity: 0.75 });
  };
  const dividend = digit(0, 0, '7') + digit(1, 0, '5') + digit(2, 0, '2');
  const q = (c, r) => digit(c, r, '1', COL.div) + digit(c + 1, r, '8', COL.div) + digit(c + 2, r, '8', COL.div);
  let head = '';
  let dx = 0;
  let dy = 0;
  if (mode === 'bar') {
    head = q(0, -1) + line(`M${-0.55 * u},${-v + 13} H${2.6 * u}`, C.navy, 6) + digit(3.1, 0, x.n.division) + digit(3.9, 0, '4');
    dx = -1.45 * u; dy = -2.35 * v + 14;
  } else if (mode === 'inline') {
    head = digit(3, 0, x.n.division) + digit(4, 0, '4') + digit(5, 0, '=') + q(6, 0);
    dx = -3.5 * u; dy = -150;
  } else if (mode === 'corner') {
    head = line(`M${2.75 * u},${-0.86 * v} V${1.12 * v} M${2.75 * u},${0.24 * v} H${6.1 * u}`, C.navy, 6) + digit(3.4, 0, '4') + q(3.4, 1);
    dx = -2.3 * u; dy = -150;
  } else {
    head = q(0, -1) + digit(-1.35, 0, '4') + path(`M${-0.78 * u},${0.24 * v} Q${-0.5 * u},${-0.4 * v} ${-0.74 * u},${-v + 13} H${2.6 * u}`, 'none', { stroke: C.navy, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    dx = -0.7 * u; dy = -2.35 * v + 14;
  }
  return g(arrow(1, 2) + arrow(2, 4) + dividend + head + work, { x: dx, y: dy });
}

export const scene = (x) => {
  const chip = (i, cx, cy, col, icon) => {
    const w = 262;
    const side = x.rtl ? 1 : -1;
    const ix = side * (w / 2 - 42);
    return x.at(
      `<g filter="url(#lift2)">${rect(-w / 2, -40, w, 80, 40, C.white)}</g>` + circle(ix, 0, 30, col) + icon(ix) +
        x.text(-side * 32, 11, x.copy.steps[i], { size: 32, maxw: 164, group: 'steps', fill: C.navy }),
      { x: cx, y: cy },
    );
  };
  const sym = (s) => (ix) => x.math(ix, 14, s, { size: 42, fill: C.white });
  const down = (ix) => line(`M${ix},-14 V14 M${ix - 10},4 L${ix},15 L${ix + 10},4`, C.white, 6.5);
  return (
    backdrop(x, { base: '#ffe0cc', blob: '#fff0e6', blobAt: [880, 360], blobS: 1.05 }) +
    x.art(person({ style: 'swoop', hair: HAIR.chestnut, skin: SKIN.warm, top: C.sky, expr: 'happy', look: [-6, 6], tilt: -4 }), { x: 852, y: 92, s: 0.98 }) +
    x.at(paper(500, 512, { grid: 38 }) + working(x), { x: 852, y: 408, r: 1.2 }) +
    x.art([[-70, -12], [70, 12]].map(([a, q]) => `<g transform="translate(${a} 0) rotate(${q})">${rect(-13, -26, 14, 40, 7, SKIN.warm)}${rect(0, -28, 14, 42, 7, SKIN.warm)}${rect(13, -25, 13, 38, 6.5, SKIN.warm)}${line('M0,-14 V6 M13.5,-14 V6', shade(SKIN.warm, -0.2), 2)}</g>`).join(''), { x: 852, y: 154 }) +
    x.art(pencil(C.orange, 150), { x: 1062, y: 640, r: 24 }) +
    chip(0, 200, 322, COL.div, sym(x.n.division)) + chip(1, 200, 418, COL.mul, sym('×')) + chip(2, 200, 514, COL.sub, sym('−')) + chip(3, 200, 610, COL.down, down) +
    // the loop: after "bring down" start again
    x.art(line('M352,610 C450,600 450,330 356,322 M378,306 L354,322 L380,340', C.orange, 7, { opacity: 0.85 })) +
    x.headline(64, 126, { size: 74, maxw: 516 })
  );
};
