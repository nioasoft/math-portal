/**
 * Character rig. A figure is drawn around the centre of its head (0,0); kids
 * have a head ~124px wide, shoulders at y≈90 and a waist at y≈260. Arms are
 * jointed strokes so each scene can pose them freely.
 */
import { C, HAIR, SKIN, shade } from './theme.mjs';
import { circle, clip, ellipse, g, line, path } from './svg.mjs';

const HEAD = 'M-61,-8 C-61,-64 61,-64 61,-8 C61,36 35,63 0,63 C-35,63 -61,36 -61,-8 Z';

const CURLS = [
  [-60, -6, 20], [-62, -32, 24], [-46, -56, 27], [-18, -72, 29], [14, -73, 29], [44, -58, 27], [61, -33, 24], [60, -6, 20],
];

const hairBack = {
  bob: (c) => path('M-74,-14 C-78,-96 78,-96 74,-14 C76,20 80,46 66,66 C40,80 -40,80 -66,66 C-80,46 -76,20 -74,-14Z', c),
  long: (c) => path('M-72,-12 C-76,-94 76,-94 72,-12 C74,40 92,92 78,142 C50,156 -50,156 -78,142 C-92,92 -74,40 -72,-12Z', c),
  pony: (c, d) =>
    path('M-40,-44 C-84,-74 -124,-46 -112,2 C-106,30 -112,46 -124,58 C-92,60 -70,34 -70,4 C-68,-16 -56,-26 -40,-44Z', c) +
    path('M-84,-42 C-104,-26 -100,10 -106,40', 'none', { stroke: d, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.6 }),
  puffs: (c, d) =>
    [[-1], [1]].map(([s]) => circle(s * 60, -50, 36, c) + circle(s * 82, -34, 22, c) + circle(s * 74, -68, 22, c) + circle(s * 52, -74, 20, c) + circle(s * 66, -48, 20, d, { opacity: 0.35 })).join(''),
  braids: (c, d) =>
    [-1, 1].map((s) => [0, 1, 2, 3].map((i) => ellipse(s * (66 + i * 2), 40 + i * 24, 15 - i, 15, i % 2 ? c : shade(c, 0.08))).join('') + ellipse(s * 73, 134, 9, 12, d)).join(''),
  bun: (c, d) => circle(0, -84, 30, c) + path('M-20,-92 C-8,-108 14,-106 22,-90', 'none', { stroke: d, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.6 }),
  curly: (c) => CURLS.map(([x, y, r]) => circle(x, y, r, c)).join(''),
  hijab: (c) => path('M-78,-6 C-82,-98 82,-98 78,-6 C82,44 96,84 78,118 C40,138 -40,138 -78,118 C-96,84 -82,44 -78,-6Z', c),
};

const hairFront = {
  short: (c, d) =>
    path('M-65,8 C-78,-50 -52,-88 -2,-84 C20,-96 54,-84 60,-58 C76,-42 72,-14 64,8 C60,-6 58,-16 52,-26 C30,-20 4,-26 -10,-40 C-20,-26 -40,-18 -52,-18 C-58,-10 -62,-2 -65,8Z', c) +
    line('M-40,-58 C-26,-72 -8,-74 10,-72', d, 6, { opacity: 0.55 }),
  swoop: (c, d) =>
    path('M-65,6 C-80,-56 -40,-94 14,-84 C54,-82 78,-46 64,8 C60,-10 56,-22 48,-30 C36,-40 24,-43 14,-45 C-4,-28 -36,-16 -54,-16 C-60,-8 -62,-2 -65,6Z', c) +
    line('M-36,-54 C-22,-68 -4,-72 16,-70', d, 6, { opacity: 0.55 }),
  curly: (c, d) =>
    path('M-62,2 C-66,-60 66,-60 62,2 C58,-14 54,-24 44,-32 C20,-44 -20,-44 -44,-32 C-54,-24 -58,-14 -62,2Z', c) +
    [[-40, -36, 15], [-16, -44, 16], [10, -45, 16], [36, -38, 15]].map(([x, y, r]) => circle(x, y, r, c)).join('') +
    [[-44, -58, 9], [-14, -76, 9], [20, -74, 9]].map(([x, y, r]) => path(`M${x - r},${y} a${r},${r} 0 0 1 ${2 * r},0`, 'none', { stroke: d, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.55 })).join(''),
  fade: (c, d) =>
    path('M-62,-4 C-66,-72 66,-72 62,-4 C58,-18 54,-30 44,-37 C20,-46 -20,-46 -44,-37 C-54,-30 -58,-18 -62,-4Z', c) +
    line('M-28,-46 C-16,-50 2,-51 14,-49', d, 5, { opacity: 0.45 }),
  bob: (c, d) =>
    path('M-66,24 C-76,-58 -44,-84 2,-82 C46,-84 76,-56 66,24 C62,0 58,-14 50,-24 C22,-18 -14,-22 -34,-38 C-42,-24 -58,-10 -66,24Z', c) +
    line('M-32,-58 C-14,-70 10,-70 28,-62', d, 6, { opacity: 0.55 }),
  long: (c, d) =>
    path('M-67,30 C-80,-56 -44,-86 0,-83 C44,-86 80,-56 67,30 C64,0 56,-20 30,-36 C18,-42 8,-45 2,-47 C-6,-44 -20,-38 -32,-34 C-54,-22 -64,0 -67,30Z', c) +
    line('M-38,-54 C-26,-66 -14,-70 -4,-72', d, 6, { opacity: 0.55 }),
  pony: (c, d) =>
    path('M-65,8 C-78,-54 -44,-86 4,-82 C48,-82 74,-50 64,8 C60,-8 56,-20 46,-30 C24,-26 -2,-32 -18,-44 C-30,-30 -58,-22 -65,8Z', c) +
    line('M-30,-60 C-14,-70 6,-70 24,-64', d, 6, { opacity: 0.55 }),
  hijab: (c, d) =>
    path('M-78,-6 C-82,-98 82,-98 78,-6 C82,40 84,76 40,96 C10,108 -40,98 -60,70 C-76,46 -78,20 -78,-6Z M-49,-4 C-49,34 -28,56 0,56 C28,56 49,34 49,-4 C49,-52 -49,-52 -49,-4Z', c, { 'fill-rule': 'evenodd' }) +
    line('M-52,64 C-20,92 30,90 60,56', d, 5, { opacity: 0.6 }) + line('M-56,-46 C-36,-74 6,-80 34,-70', d, 5, { opacity: 0.5 }),
};
hairFront.puffs = hairFront.fade;
hairFront.braids = hairFront.long;
hairFront.bun = hairFront.pony;

const mouths = {
  smile: () => line('M-15,30 Q0,45 15,30', '#8c3b32', 4.5),
  soft: () => line('M-10,33 Q0,40 10,33', '#8c3b32', 4.5),
  grin: () =>
    path('M-20,27 Q0,31 20,27 Q17,51 0,51 Q-17,51 -20,27Z', '#8c2f34') +
    path('M-17,28.5 Q0,32 17,28.5 L15.5,34 Q0,37 -15.5,34Z', '#fff') +
    path('M-10,47 Q0,38 10,47 Q0,53 -10,47Z', '#ff8b8b'),
  flat: () => line('M-10,36 Q0,33 10,36', '#8c3b32', 4.5),
  worry: () => line('M-14,40 Q-7,32 0,37 Q7,42 14,34', '#8c3b32', 4.5),
  sad: () => line('M-13,40 Q0,29 13,40', '#8c3b32', 4.5),
  o: () => ellipse(0, 37, 7.5, 9, '#8c2f34'),
};

const EXPR = {
  happy: { mouth: 'grin', brow: 0, eye: 'open' },
  smile: { mouth: 'smile', brow: 0, eye: 'open' },
  soft: { mouth: 'soft', brow: 0, eye: 'open' },
  joy: { mouth: 'grin', brow: 3, eye: 'arc' },
  calm: { mouth: 'soft', brow: 0, eye: 'closed' },
  focus: { mouth: 'soft', brow: -1, eye: 'open' },
  puzzled: { mouth: 'flat', brow: 'odd', eye: 'open' },
  worry: { mouth: 'worry', brow: 'sad', eye: 'open' },
  wow: { mouth: 'o', brow: 5, eye: 'open' },
};

function face({ expr, look, skin, brow, glasses, beard, hairColor }) {
  const e = EXPR[expr];
  const [lx, ly] = look;
  const eye = (s) => {
    const x = s * 23 + lx * 1.0;
    const y = 2 + ly;
    if (e.eye === 'arc') return line(`M${x - 9},${y + 3} Q${x},${y - 9} ${x + 9},${y + 3}`, '#26324a', 5);
    if (e.eye === 'closed') return line(`M${x - 9},${y - 1} Q${x},${y + 8} ${x + 9},${y - 1}`, '#26324a', 4.5);
    return ellipse(x, y, 6.2, 8, '#26324a') + circle(x + 2 + lx * 0.12, y - 3, 2.3, '#fff');
  };
  const browLine = (s) => {
    const x = s * 23 + lx * 1.1;
    let y = -18 + ly * 0.8;
    let a = 0;
    if (e.brow === 'sad') a = s * 4.5;
    else if (e.brow === 'odd') { y -= s > 0 ? 6 : 0; a = s > 0 ? 0 : 2; }
    else y -= e.brow;
    return line(`M${x - s * 10},${y + 1 - a} Q${x},${y - 5} ${x + s * 10},${y + 2 + a}`, brow, 4.5);
  };
  const blushC = shade(skin, 0) === SKIN.deep || skin === SKIN.brown ? '#e0605a' : '#ff8f86';
  return (
    ellipse(-37 + lx * 0.7, 23 + ly * 0.6, 11.5, 7.5, blushC, { opacity: 0.38 }) +
    ellipse(37 + lx * 0.7, 23 + ly * 0.6, 11.5, 7.5, blushC, { opacity: 0.38 }) +
    (beard
      ? path('M-60,2 C-58,52 -30,74 0,74 C30,74 58,52 60,2 C55,18 50,28 38,28 C24,21 -24,21 -38,28 C-50,28 -55,18 -60,2Z', hairColor)
      : '') +
    eye(-1) + eye(1) + browLine(-1) + browLine(1) +
    line(`M${lx * 1.35 - 3},${15 + ly * 0.8} q4,4.5 8,0`, shade(skin, -0.28), 4) +
    g(mouths[e.mouth](), { x: lx * 1.05, y: ly * 0.5 + (beard ? 2 : 0) }) +
    (glasses
      ? [-1, 1].map((s) => `<circle cx="${s * 23 + lx}" cy="${3 + ly}" r="17.5" fill="#fff" fill-opacity=".22" stroke="${glasses}" stroke-width="4"/>`).join('') +
        line(`M${lx - 6},${1 + ly} q6,-4 12,0`, glasses, 4)
      : '')
  );
}

/** Head only, centred at (0,0). */
export function head(p) {
  const { skin = SKIN.warm, hair = HAIR.brown, style = 'short', expr = 'smile', look = [0, 0], tilt = 0, glasses, beard, scarf, tie = C.coral, hat = '' } = p;
  const hc = style === 'hijab' ? scarf : hair;
  const hi = shade(hc, 0.32);
  const hs = shade(hc, -0.3);
  const sk = shade(skin, -0.16);
  const back = hairBack[style] ? hairBack[style](style === 'hijab' ? shade(hc, -0.12) : shade(hc, -0.06), style === 'braids' ? tie : hi) : '';
  return {
    back: g(back, { r: tilt }),
    front: g(
      (style === 'hijab' ? '' : ellipse(-61, 8, 12, 15, skin) + ellipse(61, 8, 12, 15, skin) + ellipse(-62, 9, 5.5, 8, sk) + ellipse(62, 9, 5.5, 8, sk)) +
        path(HEAD, skin) +
        clip(HEAD, ellipse(-look[0] * 2.4 - 58 * Math.sign(look[0] || 1), 30, 34, 80, sk, { opacity: 0.32 })) +
        face({ expr, look, skin, brow: style === 'hijab' ? '#4a3226' : hs, glasses, beard, hairColor: hair }) +
        hairFront[style](hc, hi) +
        (style === 'pony' ? circle(-66, -36, 9, tie) : '') +
        (style === 'puffs' ? circle(-46, -40, 8, tie) + circle(46, -40, 8, tie) : '') +
        hat,
      { r: tilt },
    ),
  };
}

/** Hand: small mitten with a thumb, rotated to `r`. */
export function hand([x, y], skin, { r = 0, kind = 'fist', s = 1, flip = 1 } = {}) {
  const d = shade(skin, -0.2);
  const kinds = {
    fist: ellipse(0, 0, 17, 16, skin) + ellipse(6, -12, 6, 10, skin, { transform: 'rotate(28 6 -12)' }) + line('M-4,-6 q8,2 13,-1', d, 2.6, { opacity: 0.7 }),
    open:
      ellipse(0, 0, 16, 17, skin) +
      [[-11, -14, -24], [-4, -20, -8], [4, -20, 7], [11, -15, 21]].map(([a, b, q]) => line(`M${a * 0.7},${-6} L${a},${b}`, skin, 9, { 'data-q': q })).join('') +
      line('M10,4 L21,-4', skin, 9),
    point: ellipse(0, 0, 16, 15, skin) + line('M4,-8 L9,-30', skin, 9.5) + line('M-7,-4 q6,3 12,0', d, 2.6, { opacity: 0.7 }),
    thumb: ellipse(0, 0, 17, 15, skin) + line('M0,-8 L-2,-26', skin, 11) + line('M4,-5 h10 M5,2 h10', d, 2.6, { opacity: 0.7 }),
  };
  return g(kinds[kind], { x, y, r, sx: s * flip, sy: s });
}

/**
 * Draw one arm. `pts` = [shoulder, elbow, wrist]; `sleeve` is how much of the
 * arm is covered (0–1, 1 = long sleeve).
 */
function arm(pts, { color, skin, w, sleeve, hand: h, shadow }) {
  const [a, b, c] = pts;
  const full = `M${a} Q${b} ${c}`;
  // Split the quadratic at the sleeve hem (de Casteljau).
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]);
  const t = Math.min(sleeve, 1 - (w * 0.72) / len);
  const mix = (p, q) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const ab = mix(a, b);
  const abc = mix(ab, mix(b, c));
  const cut = `M${a} Q${ab} ${abc}`;
  const cap = { 'stroke-linecap': 'round' };
  return (
    (shadow ? shadow(line(full, C.navyDeep, w + 7, { opacity: 0.14, transform: 'translate(2 6)', ...cap })) : '') +
    line(full, skin, w * 0.7) +
    hand(c, skin, { s: w / 40, ...h }) +
    line(cut, color, w)
  );
}

/**
 * Bust / half figure. `arms` = { l, r } each { e:[x,y], h:[x,y], hand:{}, over }.
 * Arms marked `behind` are drawn before the torso.
 */
export function person(p) {
  const { skin = SKIN.warm, top = C.orange, adult = false, pattern, arms = {}, sleeve = adult ? 1 : 0.45, len = 290, collar = 'round', apron, headY = 0, legs } = p;
  const sh = adult ? 82 : 62;
  const w = adult ? 48 : 40;
  const y0 = adult ? 100 : 86;
  const bodyD = adult
    ? `M-24,${y0 - 8} C-62,${y0} -98,${y0 + 8} -108,${y0 + 52} L-104,${len} L104,${len} L108,${y0 + 52} C98,${y0 + 8} 62,${y0} 24,${y0 - 8} Q0,${y0 + 10} -24,${y0 - 8}Z`
    : `M-20,${y0 - 6} C-50,${y0} -76,${y0 + 8} -83,${y0 + 42} L-84,${len} L84,${len} L83,${y0 + 42} C76,${y0 + 8} 50,${y0} 20,${y0 - 6} Q0,${y0 + 10} -20,${y0 - 6}Z`;
  // Standing figures get a rounded hem instead of a straight cut.
  const hem = legs && !adult ? bodyD.replace(`L-84,${len} L84,${len}`, `L-78,${len - 18} Q-76,${len + 4} -52,${len + 6} H52 Q76,${len + 4} 78,${len - 18}`) : bodyD;
  const hd = head({ ...p, skin });
  const sk = shade(skin, -0.2);
  const nw = adult ? 24 : 18;
  const neck =
    path(`M${-nw},40 L${-nw},${y0 - 4} Q0,${y0 + 26} ${nw},${y0 - 4} L${nw},40Z`, skin) +
    path(`M${-nw},50 L${-nw},72 Q0,92 ${nw},66 L${nw},50Z`, sk, { opacity: 0.75 });
  const pat = {
    stripes: () => [0, 1, 2, 3, 4, 5].map((i) => line(`M-120,${y0 + 34 + i * 34} q120,16 240,0`, p.patternColor ?? '#fff', 11, { opacity: 0.85 })).join(''),
    star: () => g(star(0, 0, 27, p.patternColor ?? C.sun), { y: y0 + 74 }),
    dots: () => Array.from({ length: 30 }, (_, i) => circle(-100 + (i % 6) * 40 + (Math.floor(i / 6) % 2) * 20, y0 + 26 + Math.floor(i / 6) * 34, 5, p.patternColor ?? '#fff', { opacity: 0.8 })).join(''),
    cardigan: () =>
      path(`M-26,${y0 - 14} L0,${y0 + 96} L26,${y0 - 14}Z`, p.patternColor ?? '#fff') + line(`M0,${y0 + 96}V${len}`, shade(top, -0.25), 4) + [0, 1, 2].map((i) => circle(10, y0 + 116 + i * 34, 4.5, shade(top, -0.4))).join(''),
    heart: () => path(`M0,${y0 + 94} C-40,${y0 + 66} -26,${y0 + 40} 0,${y0 + 58} C26,${y0 + 40} 40,${y0 + 66} 0,${y0 + 94}Z`, p.patternColor ?? '#fff'),
  };
  const torso =
    (p.bottom ? path(`M-80,${len - 26} H80 L86,${len + 260} H-86Z`, p.bottom) : '') +
    path(hem, top) +
    clip(
      hem,
      (pattern ? pat[pattern]() : '') +
        path(`M${-sh - 50},${y0} C${-sh},${y0 + 30} ${-sh + 22},${y0 + 90} ${-sh + 8},${len} H${-sh - 60}Z`, C.navyDeep, { opacity: 0.09 }) +
        (apron
          ? path(`M-44,${y0 + 40} H44 L62,${y0 + 110} V${len} H-62 V${y0 + 110}Z`, apron) + line(`M-44,${y0 + 40} L-30,${y0 - 10} M44,${y0 + 40} L30,${y0 - 10}`, apron, 9)
          : '') +
        ellipse(0, y0 - 4, nw + 26, 24, C.navyDeep, { opacity: 0.1 }),
    ) +
    (collar === 'round' && pattern !== 'cardigan' ? line(`M${-nw - 3},${y0 - 7} Q0,${y0 + 22} ${nw + 3},${y0 - 7}`, shade(top, -0.18), 7) : '') +
    (collar === 'shirt'
      ? path(`M${-nw - 6},${y0 - 14} L0,${y0 + 14} L-22,${y0 + 34} L${-nw - 18},${y0 - 2}Z`, '#fff') + path(`M${nw + 6},${y0 - 14} L0,${y0 + 14} L22,${y0 + 34} L${nw + 18},${y0 - 2}Z`, '#fff')
      : '');
  const mk = (side) => {
    const a = arms[side];
    if (!a) return '';
    const s = side === 'l' ? -1 : 1;
    return arm([a.s ?? [s * (sh + 1), y0 + 27], a.e, a.h], { color: a.color ?? top, skin, w, sleeve: a.sleeve ?? sleeve, hand: { flip: s, ...a.hand }, shadow: a.shadow === false ? null : (x) => clip(bodyD, x) });
  };
  const layer = (when) => ['l', 'r'].filter((s) => arms[s] && (arms[s].layer ?? 'front') === when).map(mk).join('');
  return (
    g(hd.back, { y: headY }) +
    layer('behind') +
    (legs ?? '') +
    // Neck sits between hair and torso so the collar overlaps it.
    neck + torso + layer('mid') + g(hd.front, { y: headY }) + layer('front')
  );
}

export function star(x, y, r, fill) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.5 : r;
    p.push(`${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${p.join(' ')}" fill="${fill}" stroke="${fill}" stroke-width="${r * 0.22}" stroke-linejoin="round"/>`;
}

/** Leg as a jointed stroke with a shoe. */
export function leg(pts, { color = C.navy, shoe = C.coral, skin, short = false, w = 42, r = 0, dir = 1 } = {}) {
  const [a, b, c] = pts;
  const d = `M${a} Q${b} ${c}`;
  const mid = [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4];
  const half = `M${a} Q${[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]} ${mid}`;
  return (
    line(d, short ? skin : color, short ? w * 0.68 : w) +
    (short ? line(half, color, w) : '') +
    g(path('M-18,-16 H14 C18,-6 40,-4 42,10 C42,18 38,20 32,20 H-18 C-24,20 -24,-16 -18,-16Z', shoe) + path('M-21,13 H42 C42,20 38,22 32,22 H-16 C-22,22 -22,18 -21,13Z', '#fff'), { x: c[0], y: c[1] + 8, r, sx: dir })
  );
}

export { HAIR, SKIN };
