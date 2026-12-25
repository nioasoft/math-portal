/** Open Graph cards (1200×630 JPG), app icons and the logo, all built on the orange calculator. */
import sharp from 'sharp';
import { C, HAIR, SKIN } from '../lib/theme.mjs';
import { circle, contact, document, g, line, localizeSigns, makeCtx, path, rect } from '../lib/svg.mjs';
import { person, star } from '../lib/people.mjs';
import { ball, block, books, calculator, clock, die, operators, paper, pencil, plant, sparkle } from '../lib/props.mjs';

const W = 1200;
const H = 630;

const kidA = (o = {}) => person({ style: 'curly', hair: HAIR.brown, skin: SKIN.tan, top: C.sky, pattern: 'stripes', expr: 'joy', look: [-7, 2], tilt: -4, len: 420, ...o });
const kidB = (o = {}) => person({ style: 'pony', hair: HAIR.ginger, skin: SKIN.light, top: C.grape, pattern: 'star', expr: 'happy', look: [7, 2], tilt: 4, len: 420, ...o });
const parent = (o = {}) => person({ adult: true, style: 'long', hair: HAIR.brown, skin: SKIN.warm, top: C.coral, pattern: 'cardigan', expr: 'smile', look: [8, 5], tilt: 5, len: 460, ...o });

const sheet = (x, rows, w = 250, h = 320) =>
  paper(w, h, { fold: false }) + rect(-w / 2, -h / 2, w, 46, 16, C.orange) + rect(-w / 2, -h / 2 + 24, w, 24, 0, C.orange) + rect(-w / 2 + 22, -h / 2 + 17, w * 0.42, 13, 6.5, '#fff', { opacity: 0.85 }) +
  rows.map((s, i) => { const y = -h / 2 + 96 + i * 54; return x.math(-w * 0.1, y, s, { size: 32, maxw: w * 0.6 }) + rect(w * 0.24, y - 28, w * 0.18, 36, 7, '#fff', { stroke: '#c5d3e2', 'stroke-width': 3 }); }).join('');

const SCENES = {
  default: (x) => ({
    base: '#ffe9d1', blob: '#fff6ea', accent: C.orangeDark,
    art:
      x.at(sheet(x, [`6 × 7 =`, `56 ${x.n.division} 8 =`, '45 + 38 =', '92 − 47 ='], 250, 320), { x: 790, y: 226, r: -8 }) +
      x.art(contact(0, 132, 170, 18), { x: 990, y: 448 }) + x.art(calculator({ tilt: 6, wave: true }), { x: 1000, y: 420, s: 1.02 }) +
      x.at(contact(4, 50, 60) + block(92, C.sky) + x.math(0, 25, '3', { size: 70, fill: C.white }), { x: 800, y: 520 }) +
      x.at(contact(0, 46, 52) + die(5, 84), { x: 1122, y: 528, r: 8 }) + x.art(sparkle(1104, 120, 22) + sparkle(690, 440, 16, C.coral) + sparkle(980, 110, 14, C.sky)),
  }),
  worksheets: (x) => ({
    base: '#dcebff', blob: '#eef5ff', accent: C.orangeDark,
    art:
      x.at(sheet(x, ['7 × 8 =', '9 × 6 =', '4 × 7 =', '8 × 3 ='], 270, 350), { x: 1010, y: 280, r: 10 }) +
      x.at(sheet(x, [`63 ${x.n.division} 7 =`, `48 ${x.n.division} 6 =`, `36 ${x.n.division} 4 =`, `81 ${x.n.division} 9 =`], 270, 350), { x: 800, y: 300, r: -8 }) +
      x.at(paper(286, 384, { grid: 32, fold: true }) + rect(-143, -192, 286, 50, 16, C.orange) + rect(-143, -166, 286, 26, 0, C.orange) + rect(-119, -174, 120, 14, 7, '#fff', { opacity: 0.85 }) +
        ['23 + 45 = 68', '80 − 34 = 46', `72 ${x.n.division} 8 = 9`, '6 × 7 = 42'].map((s, i) => x.math(-14, -82 + i * 66, s, { size: 33, maxw: 206 }) + line(`M${104},${-92 + i * 66} l8,9 l16,-20`, C.mint, 7)).join(''), { x: 906, y: 330, r: 1 }) +
      x.art(pencil(C.sun, 150), { x: 1070, y: 552, r: 32 }) + x.art(contact(0, 0, 90, 10) + calculator({ tilt: -8 }), { x: 706, y: 520, s: 0.52 }),
  }),
  games: (x) => ({
    base: '#cfc4ff', blob: '#e6dfff', accent: '#6431c4',
    art:
      x.art(contact(0, 0, 330, 26, 0.18), { x: 900, y: 548 }) +
      // Painted in screen order so each block covers its neighbour's side face.
      [[740, C.mint, '4'], [896, C.coral, '×'], [1052, C.sky, '6']].sort((a, b) => x.X(a[0]) - x.X(b[0])).map(([px, col, t]) => x.at(block(150, col) + x.math(0, 41, t, { size: 116, fill: C.white }), { x: px, y: 460 })).join('') +
      x.art(calculator({ tilt: 4, wave: true }), { x: 830, y: 226, s: 0.92 }) + x.at(die(3, 118, C.sun), { x: 1016, y: 290, r: -9 }) + x.at(die(6, 92), { x: 1106, y: 186, r: 14 }) +
      x.art(star(1010, 116, 30, C.sun) + star(694, 116, 22, C.coral) + sparkle(1140, 372, 20, C.white) + sparkle(668, 330, 16, C.white)),
  }),
  'times-table': (x) => {
    const u = 58;
    let grid = '';
    for (let r = 0; r <= 6; r++) for (let c = 0; c <= 6; c++) {
      const px = -3.5 * u + c * u;
      const py = -3.5 * u + r * u;
      const hd = !r || !c;
      const hot = r === 4 && c === 6;
      const inArr = r && c && r <= 4 && c <= 6;
      grid += rect(px + 3, py + 3, u - 6, u - 6, 10, hd ? C.navy : hot ? C.orange : inArr ? '#ffe3c9' : '#eef3f9') + x.math(px + u / 2, py + u / 2 + 9.5, !r && !c ? '×' : hd ? r + c : r * c, { size: hot ? 31 : 26, fill: hd || hot ? C.white : inArr ? '#8a4a16' : '#6a7f99' });
    }
    return {
      base: '#d3f2dc', blob: '#e9f9ee', accent: C.orangeDark,
      art:
        x.at(`<g filter="url(#lift)">${rect(-3.5 * u - 18, -3.5 * u - 18, 7 * u + 36, 7 * u + 36, 28, C.white)}</g>` + grid, { x: 950, y: 268, r: 2 }) +
        x.art(kidA({ expr: 'happy', look: [6, -4], tilt: 4, arms: { l: { e: [-128, 200], h: [-60, 262] }, r: { e: [136, 150], h: [140, 52], hand: { kind: 'point', r: 22 } } } }), { x: 652, y: 432, s: 0.86 }) +
        x.at(`<g filter="url(#lift2)">${rect(-140, -44, 280, 88, 26, C.navy)}</g>` + x.math(0, 17, '4 × 6 = 24', { size: 48, fill: C.white, maxw: 240 }), { x: 968, y: 556 }),
    };
  },
  help: (x) => ({
    base: '#ffe0dc', blob: '#fff0ee', accent: C.orangeDark,
    art:
      x.at(clock(52, 4, 0, C.sky), { x: 706, y: 128 }) + x.art(plant(C.sky), { x: 1136, y: 506, s: 0.95 }) +
      x.art(parent({ look: [-8, 6], tilt: -4, arms: { l: { e: [-172, 200], h: [-190, 280], layer: 'behind' } } }), { x: 1010, y: 208, s: 1.02 }) +
      x.art(kidB({ style: 'bob', hair: HAIR.brown, skin: SKIN.warm, top: C.sun, pattern: 'stripes', patternColor: C.orange, look: [-5, 7], tilt: -4, arms: { l: { e: [-124, 206], h: [-52, 236] }, r: { e: [122, 206], h: [36, 240] } } }), { x: 790, y: 300, s: 0.98 }) +
      rect(-10, 510, W + 20, 140, 0, C.wood) + rect(-10, 510, W + 20, 13, 0, C.woodLight) +
      x.art(contact(0, 10, 170, 12) + path('M-160,8 L-128,-46 H0 V8Z', C.white) + path('M160,8 L128,-46 H0 V8Z', '#f1f4f8') + line('M0,-46 V8', '#d8dfe8', 4), { x: 800, y: 556, s: 1.05 }) +
      x.at(x.math(-66, 0, '3 × 4', { size: 34 }) + x.math(68, 0, '12', { size: 34, fill: C.orangeDark }), { x: 800, y: 548 }) + x.art(books([[C.sky, 110], [C.orange, 96]]), { x: 1068, y: 584 }) + x.art(ball(24), { x: 640, y: 574, s: 1 }),
  }),
};

function og(x, copy, kind) {
  const s = SCENES[kind](x);
  const h = copy[kind];
  const flip = x.rtl ? `translate(${W} 0) scale(-1 1)` : '';
  // The help scene carries a table across the card, so its text block sits higher.
  const top = kind === 'help' ? (x.locale === 'ar' ? 222 : 236) : 262;
  return (
    rect(0, 0, W, H, 0, s.base) + `<g transform="${flip}">${path('M430,660 C360,420 480,110 760,70 C980,10 1230,-60 1260,200 V660Z', s.blob) + circle(60, 640, 150, '#fff', { opacity: 0.35 })}</g>` +
    s.art +
    x.art(rect(-39, -39, 78, 78, 22, C.white, { filter: 'url(#lift2)' }) + g(calculator({ tilt: 0 }), { s: 0.225 }), { x: 103, y: 96 }) +
    x.text(x.X(160), 111, copy.brand, { size: 44, weight: 900, anchor: x.start }) +
    x.headline(64, top, { size: 68, maxw: 510, lines: h.headline, accent: s.accent }) +
    x.text(x.X(64), top + (x.locale === 'ar' ? 160 : 146), h.sub, { size: 30, weight: 700, anchor: x.start, fill: '#3b5a80', maxw: 510 }) +
    x.at(rect(-124, -29, 248, 58, 29, C.navy) + x.math(0, 10, 'www.tirgul.net', { size: 28, weight: 800, fill: C.white }), { x: 188, y: kind === 'help' ? 462 : 526 })
  );
}

export async function renderOg({ studio, copy, locales, save, report, fit }) {
  for (const locale of locales)
    for (const kind of Object.keys(SCENES)) {
      const x = makeCtx(locale, {}, W, H);
      const { png, issues } = await studio.shoot(localizeSigns(document(og(x, copy[locale].og, kind), W, H), locale), { w: W, h: H });
      report(`og/${locale}/${kind}`, issues);
      const base = await sharp(png).resize(W, H, { kernel: 'lanczos3' }).png().toBuffer();
      const jpg = await fit((quality) => sharp(base).jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer(), 150 * 1024, 90);
      await save(`public/images/og/${locale}/${kind}.jpg`, jpg);
      if (locale === 'he' && kind === 'default') {
        await save('src/app/opengraph-image.jpg', jpg);
        await save('src/app/twitter-image.jpg', jpg);
      }
    }
}

export async function renderBrand({ studio, save }) {
  const logo = g(calculator({ tilt: -10 }), { x: 190, y: 262, s: 1.14 }) + g(operators(), { x: 375, y: 256, s: 0.98 });
  const tile = (inner, r) => rect(0, 0, 512, 512, r, C.white) + inner;
  // Icons drop the loose operators so the face still reads at 16–48px.
  const mark = g(calculator({ tilt: -8 }), { x: 256, y: 260, s: 1.5 });
  const shoot = async (inner, transparent) => (await studio.shoot(document(inner, 512, 512), { w: 512, h: 512, transparent })).png;
  const png = (buf, size) => sharp(buf).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9, palette: true, quality: 95, effort: 10 }).toBuffer();
  await save('public/logo.png', await png(await shoot(tile(logo, 0), false), 512));
  await save('src/app/icon.png', await png(await shoot(tile(mark, 112), true), 512));
  // iOS applies its own mask and paints transparency black, so this one is full-bleed.
  await save('src/app/apple-icon.png', await png(await shoot(tile(mark, 0), false), 180));
}
