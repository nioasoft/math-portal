import { C, HAIR, SKIN } from '../lib/theme.mjs';
import { circle, clip, contact, g, line, path, rect, roundRectPath } from '../lib/svg.mjs';
import { hand, person } from '../lib/people.mjs';
import { backdrop, books, clock, lamp, pencil, table, tick } from '../lib/props.mjs';

/** Four o'clock, a clear desk and the mountain of work split into small hills. */
export const scene = (x) => {
  const hill = (cx, w, h, col) => path(`M${cx - w},70 Q${cx - w * 0.45},${70 - h * 1.05} ${cx},${70 - h} Q${cx + w * 0.45},${70 - h * 1.05} ${cx + w},70Z`, col);
  const flag = (fx, fy, done) => line(`M${fx},${fy} V${fy - 58}`, C.navy, 6) + circle(fx, fy - 74, 22, done ? C.mint : C.white, { stroke: done ? C.mint : '#b9c7d8', 'stroke-width': 5 }) + (done ? g(tick(0.85, C.white), { x: fx, y: fy - 74, sx: x.side, sy: 1 }) : '');
  const F = roundRectPath(-262, -128, 524, 256, 18);
  return (
    backdrop(x, { base: '#d5eee6', blob: '#e8f7f2', blobAt: [860, 280], blobS: 1.05 }) +
    x.art(
      `<g filter="url(#lift)">${rect(-278, -144, 556, 288, 26, C.white)}</g>` +
        clip(F, path(F, '#cfeaff') + circle(-232, -100, 34, C.sun) +
          g(path('M-120,140 L30,-86 L180,140Z', '#b7cfe4') + path('M30,-86 L-2,-38 L18,-48 L34,-30 L50,-46 L62,-38Z', '#fff'), { x: 10, y: 0, o: 0.7 }) +
          g(hill(-186, 104, 74, '#7fd08a') + hill(-62, 104, 92, '#5fbf74') + hill(66, 104, 78, '#7fd08a') + hill(190, 110, 96, '#5fbf74') + rect(-270, 68, 540, 70, 0, '#5fbf74') + path('M-262,100 C-170,70 -120,120 -30,96 C60,70 120,120 262,88', 'none', { stroke: '#fff3d0', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-dasharray': '1 26' }), { y: 20 }) +
          flag(-186, 20, true) + flag(-62, 2, true) + flag(66, 16, false) + flag(190, -2, false)),
      { x: 348, y: 368 },
    ) +
    x.at(clock(74, 4, 0, C.orange), { x: 1064, y: 140 }) +
    x.art(person({ style: 'fade', hair: HAIR.black, skin: SKIN.brown, top: C.coral, pattern: 'stripes', expr: 'soft', look: [-7, 9], tilt: -5, arms: { l: { e: [-128, 214], h: [-46, 252], hand: { r: -10 } } } }), { x: 836, y: 262, s: 1.08 }) +
    table(x.W, 540, x.H, '#e0a468') +
    x.art(contact(0, 8, 170, 12) + path('M-160,8 L-128,-46 H0 V8Z', C.white) + path('M160,8 L128,-46 H0 V8Z', '#f1f4f8') + line('M-116,-30 H-26 M-124,-14 H-30 M26,-30 H104 M30,-14 H84', '#c6d4e4', 5) + line('M0,-46 V8', '#d8dfe8', 4), { x: 836, y: 576 }) +
    x.art(pencil(C.sky, 84), { x: 806, y: 556, r: 38 }) +
    x.art(line('M946,522 Q930,560 870,532', SKIN.brown, 29) + hand([852, 526], SKIN.brown, { r: -50, s: 1.05 }) + line('M930,440 Q966,484 950,520', C.coral, 43)) +
    x.art(lamp(C.orange), { x: 1092, y: 582, s: 1 }) +
    x.art(books(), { x: 130, y: 600 }) +
    x.art(contact(0, 24, 74) + rect(-66, -14, 132, 34, 12, C.navyDeep) + rect(-60, -18, 120, 30, 10, C.navy) + path('M4,-14 a12,12 0 1 0 10,18 a10,10 0 0 1 -10,-18Z', C.sun), { x: 376, y: 590 }) +
    x.headline(64, 116, { size: 70, maxw: 620 })
  );
};
