/** Low-level SVG helpers. Everything returns a string. */
import { C, FONT, MATH_FONT, NOTATION, RTL } from './theme.mjs';

let uid = 0;
export const nextId = (p = 'i') => `${p}${++uid}`;

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${esc(v)}"`)
    .join('');

export const path = (d, fill = 'none', o = {}) => `<path${attrs({ d, fill, ...o })}/>`;
export const line = (d, stroke, w, o = {}) =>
  path(d, 'none', { stroke, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round', ...o });
export const circle = (cx, cy, r, fill, o = {}) => `<circle${attrs({ cx, cy, r, fill, ...o })}/>`;
export const ellipse = (cx, cy, rx, ry, fill, o = {}) => `<ellipse${attrs({ cx, cy, rx, ry, fill, ...o })}/>`;
export const rect = (x, y, w, h, rx, fill, o = {}) =>
  `<rect${attrs({ x, y, width: w, height: h, rx, fill, ...o })}/>`;
export const poly = (pts, fill, o = {}) =>
  `<polygon${attrs({ points: pts.map((p) => p.join(',')).join(' '), fill, ...o })}/>`;

/** `[[28]]` inside a string becomes a span that the renderer rings by hand; `__x__` gets underlined. */
const rich = (s) =>
  esc(s)
    .replace(/ ?\[\[(.+?)\]\] ?/g, '\u2002<tspan data-mark="ring">$1</tspan>\u2002')
    .replace(/__(.+?)__/g, '<tspan data-mark="under">$1</tspan>');

/** Group with translate / rotate / scale. */
export function g(content, { x = 0, y = 0, r = 0, s = 1, sx, sy, o, filter } = {}) {
  const t = [`translate(${x} ${y})`];
  if (r) t.push(`rotate(${r})`);
  if (s !== 1 || sx !== undefined || sy !== undefined) t.push(`scale(${sx ?? s} ${sy ?? s})`);
  return `<g transform="${t.join(' ')}"${o !== undefined ? ` opacity="${o}"` : ''}${filter ? ` filter="url(#${filter})"` : ''}>${content}</g>`;
}

/** Clip `content` to the shape `d`. */
export function clip(d, content) {
  const id = nextId('c');
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${content}</g>`;
}

export const roundRectPath = (x, y, w, h, r) =>
  `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}z`;

/** Soft contact shadow. */
export const contact = (cx, cy, rx, ry = rx * 0.16, o = 0.2) =>
  ellipse(cx, cy, rx, ry, C.navyDeep, { opacity: o, filter: 'url(#soft)' });

export const DEFS = `
<filter id="soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="${C.navyDeep}" flood-opacity=".2"/></filter>
<filter id="lift2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="${C.navyDeep}" flood-opacity=".22"/></filter>`;

/**
 * Per-render context: locale, direction and text helpers. Scenes are composed
 * left-to-right; `X()` and `at()` mirror positions for he/ar while text and
 * maths stay readable.
 */
export function makeCtx(locale, copy, W = 1200, H = 675) {
  const rtl = RTL.has(locale);
  const dir = rtl ? 'rtl' : 'ltr';
  const n = NOTATION[locale];

  /** Text. `maxw` shrinks to fit in the browser; `group` shrinks siblings together. */
  function text(x, y, str, o = {}) {
    const { size = 30, weight = 800, fill = C.navy, anchor = 'middle', maxw, group, math, r, spacing, opacity, stroke, sw } = o;
    const d = math ? 'ltr' : dir;
    // With direction=rtl SVG flips start/end; callers always speak visual left/right.
    const a = anchor === 'middle' ? 'middle' : (anchor === 'left') === (d === 'ltr') ? 'start' : 'end';
    return `<text${attrs({
      x, y, fill, opacity,
      textAnchor: a,
      direction: d,
      fontSize: size,
      fontWeight: weight,
      letterSpacing: spacing,
      fontFamily: math ? MATH_FONT + ', ' + FONT[locale] : FONT[locale],
      'data-maxw': maxw,
      'data-group': group,
      stroke, strokeWidth: sw, paintOrder: stroke ? 'stroke' : undefined, strokeLinejoin: stroke ? 'round' : undefined,
      transform: r ? `rotate(${r} ${x} ${y})` : undefined,
    })} style="unicode-bidi:isolate">${rich(str)}</text>`;
  }

  const ctx = {
    locale, rtl, dir, copy, W, H, n,
    /** Multiply directional offsets inside `at()` groups by this. */
    side: rtl ? -1 : 1,
    X: (x) => (rtl ? W - x : x),
    /** Visual side that corresponds to the reading start. */
    start: rtl ? 'right' : 'left',
    end: rtl ? 'left' : 'right',
    text,
    math: (x, y, str, o = {}) => text(x, y, str, { math: true, weight: 900, ...o }),
    /** Place text-free artwork, mirrored for RTL. */
    art: (content, { x = 0, y = 0, r = 0, s = 1, o } = {}) =>
      g(content, { x: rtl ? W - x : x, y, r: rtl ? -r : r, sx: rtl ? -s : s, sy: s, o }),
    /** Place artwork that contains text, centred on its own origin; never mirrored. */
    at: (content, { x = 0, y = 0, r = 0, s = 1, o } = {}) => g(content, { x: rtl ? W - x : x, y, r: rtl ? -r : r, s, o }),
    num: (v) => {
      const [i, f] = String(v).split('.');
      return i.replace(/\B(?=(\d{3})+(?!\d))/g, n.thousands) + (f ? n.decimal + f : '');
    },
    /** Headline: 1–2 lines, second line in the accent colour. */
    headline(x, y, o = {}) {
      const { size = 70, maxw = 560, anchor = ctx.start, fill = C.navy, accent = C.orangeDark, lines = copy.headline, lh = 1.12, flip = true } = o;
      const px = flip ? ctx.X(x) : x;
      const k = locale === 'zh' ? 0.92 : locale === 'ar' ? 0.88 : locale === 'he' ? 1.08 : 1;
      const lead = locale === 'ar' ? lh + 0.2 : lh;
      const id = nextId('h');
      return lines
        .map((l, i) =>
          text(px, y + i * size * k * lead, l, {
            size: size * k, weight: 900, anchor, maxw, group: id,
            fill: i === lines.length - 1 && lines.length > 1 ? accent : fill,
            spacing: locale === 'ar' || locale === 'zh' ? 0 : -0.8,
          }),
        )
        .join('');
    },
    /** Stacked fraction centred on (x, y). */
    frac(x, y, a, b, { size = 40, fill = C.navy, bar = Math.max(3, size * 0.09) } = {}) {
      const w = size * 0.34 * Math.max(String(a).length, String(b).length) + size * 0.16;
      return (
        text(x, y - size * 0.2, a, { math: true, weight: 900, size, fill }) +
        text(x, y + size * 0.86, b, { math: true, weight: 900, size, fill }) +
        line(`M${x - w},${y}H${x + w}`, fill, bar)
      );
    },
  };
  return ctx;
}

export const document = (inner, W, H) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEFS}</defs>${inner}</svg>`;

/** Scenes are drawn with ×; German and Russian schools write a raised dot. */
export const localizeSigns = (markup, locale) => markup.replaceAll('×', NOTATION[locale].multiplication);
