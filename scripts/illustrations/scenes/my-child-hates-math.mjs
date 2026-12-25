import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, g, line, path, poly, rect } from '../lib/svg.mjs';
import { leg, person } from '../lib/people.mjs';
import { ball, bubble, sparkle } from '../lib/props.mjs';

/** "Not yet" keeps the door open: a sunny doorway full of friendly shapes. */
export const scene = (x) =>
  rect(0, 0, x.W, x.H, 0, '#5b6fb5') +
  x.art(
    circle(960, 330, 420, '#6c81c8') + rect(0, 560, 1200, 120, 0, '#43559a') + rect(0, 552, 1200, 12, 0, '#8496d6') +
      // light spilling onto the floor
      path('M800,560 H1090 L1010,690 H520Z', '#dcb878', { opacity: 0.88 }) +
      // doorway
      rect(782, 86, 326, 478, 12, '#fff3da') + rect(800, 104, 290, 460, 4, '#ffd76a') + circle(945, 420, 150, '#ffe69b') + path('M800,564 V486 Q880,440 950,486 Q1020,446 1090,474 V564Z', '#8ed596') + path('M890,564 Q930,500 960,478 Q952,510 990,564Z', '#fff3da') +
      circle(1020, 176, 36, '#fff6d6') +
      // open door leaf
      path('M1090,104 L1172,58 V624 L1090,564Z', C.orange) + path('M1104,126 L1158,98 V300 L1104,306Z M1104,340 L1158,342 V584 L1104,548Z', shade(C.orange, 0.25)) + circle(1158, 330, 8, C.sun) +
      // friendly shapes floating out
      g(poly([[0, -34], [-36, 28], [36, 28]], C.sky, { stroke: C.sky, 'stroke-width': 10, 'stroke-linejoin': 'round' }), { x: 862, y: 206, r: -14 }) + g(rect(-28, -28, 56, 56, 9, C.coral), { x: 1022, y: 300, r: 16 }) + g(circle(0, 0, 30, C.grape), { x: 856, y: 352 }) + g(line('M-20,0H20M0,-20V20', C.white, 13), { x: 942, y: 262, r: 10 }) +
      sparkle(742, 160, 16) + sparkle(720, 420, 12, C.white) + sparkle(1010, 398, 14, C.white),
  ) +
  x.art(contact(0, 0, 60, 10, 0.3) + g(ball(42), { y: -42 }), { x: 366, y: 612 }) +
  x.art(
    person({
      style: 'pony', hair: HAIR.brown, skin: SKIN.warm, top: C.sun, pattern: 'star', patternColor: C.orange, expr: 'happy', look: [8, 1], tilt: 4, len: 226, tie: C.coral,
      legs: contact(0, 412, 110, 14, 0.3) + leg([[-30, 224], [-42, 310], [-44, 386]], { color: C.navy, shoe: C.coral }) + leg([[32, 224], [48, 310], [44, 386]], { color: C.navy, shoe: C.coral }),
      arms: { l: { e: [-134, 176], h: [-92, 224], hand: { r: 10 } }, r: { e: [138, 160], h: [176, 86], hand: { kind: 'open', r: 40 } } },
    }),
    { x: 590, y: 280, s: 0.83 },
  ) +
  x.at(bubble(386, 104, 226 * x.side, -6, C.white) + x.text(0, 13, x.copy.say, { size: 38, maxw: 334 }), { x: 262, y: 344 }) +
  x.headline(64, 128, { size: 78, maxw: 430, fill: C.white, accent: C.sun });
