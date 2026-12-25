/** Chromium host: serves the bundled fonts, fits text and rasterises SVG. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const FONTS = ['assistant', 'noto-sans-arabic', 'nunito', 'noto-sans-sc'];
const HOST = 'http://illustrations.local';

const fontDir = (name) => path.dirname(require.resolve(`@fontsource-variable/${name}/package.json`));

export async function openStudio({ width = 1200, height = 675, scale = 2 } = {}) {
  // Prefer the browser matching the installed Playwright; otherwise any system Chromium.
  const candidates = [process.env.CHROMIUM_PATH, chromium.executablePath(), '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'];
  const executablePath = candidates.find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.route(`${HOST}/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') {
      const links = FONTS.map((f) => `<link rel="stylesheet" href="/${f}/index.css">`).join('');
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><meta charset="utf-8">${links}<style>html,body{margin:0;background:transparent}svg{display:block}</style><div id="stage"></div>`,
      });
    }
    const [, name, ...rest] = pathname.split('/');
    if (!FONTS.includes(name)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({
      body: fs.readFileSync(path.join(fontDir(name), ...rest)),
      contentType: pathname.endsWith('.css') ? 'text/css' : 'font/woff2',
    });
  });
  await page.goto(HOST + '/');

  /** Render an SVG string; resolves to { png, issues }. */
  async function shoot(svg, { w = width, h = height, transparent = false, safe = 18 } = {}) {
    await page.setViewportSize({ width: w, height: h });
    const issues = await page.evaluate(
      async ({ svg, w, h, safe }) => {
        const stage = document.getElementById('stage');
        stage.innerHTML = svg;
        await document.fonts.ready;
        await Promise.all([...document.fonts].filter((f) => f.status === 'loading').map((f) => f.loaded));
        const texts = [...stage.querySelectorAll('text')];
        const ratio = new Map();
        const groups = {};
        for (const t of texts) {
          const max = Number(t.dataset.maxw);
          if (!max) continue;
          const k = Math.min(1, max / t.getComputedTextLength());
          ratio.set(t, k);
          const id = t.dataset.group;
          if (id) groups[id] = Math.min(groups[id] ?? 1, k);
        }
        const out = [];
        for (const [t, k] of ratio) {
          const f = groups[t.dataset.group] ?? k;
          if (f < 1) t.setAttribute('font-size', String(Number(t.getAttribute('font-size')) * f));
          if (f < 0.62) out.push(`text shrunk to ${Math.round(f * 100)}%: "${t.textContent}"`);
        }
        // Hand-drawn marks around measured spans.
        for (const span of stage.querySelectorAll('[data-mark]')) {
          const t = span.closest('text');
          const all = t.textContent;
          const at = all.indexOf(span.textContent);
          const ext = [...span.textContent].map((_, i) => t.getExtentOfChar(at + i));
          const x0 = Math.min(...ext.map((e) => e.x));
          const x1 = Math.max(...ext.map((e) => e.x + e.width));
          const y0 = Math.min(...ext.map((e) => e.y));
          const hh = ext[0].height;
          const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const cx = (x0 + x1) / 2;
          const cy = y0 + hh * 0.52;
          const rx = (x1 - x0) / 2 + 12;
          const ry = hh * 0.44;
          p.setAttribute(
            'd',
            span.dataset.mark === 'ring'
              ? `M${cx - rx * 0.4},${cy - ry * 1.02} C${cx + rx * 0.7},${cy - ry * 1.25} ${cx + rx * 1.35},${cy + ry * 0.2} ${cx + rx * 0.5},${cy + ry * 0.92} C${cx - rx * 0.5},${cy + ry * 1.35} ${cx - rx * 1.4},${cy + ry * 0.4} ${cx - rx * 0.85},${cy - ry * 0.55} C${cx - rx * 0.6},${cy - ry * 1} ${cx - rx * 0.1},${cy - ry * 1.15} ${cx + rx * 0.35},${cy - ry * 1.02}`
              : `M${x0},${y0 + hh * 0.98} Q${cx},${y0 + hh * 1.08} ${x1},${y0 + hh * 0.95}`,
          );
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', span.dataset.mark === 'ring' ? '#f97316' : '#4d96ff');
          p.setAttribute('stroke-width', '5');
          p.setAttribute('stroke-linecap', 'round');
          t.after(p);
        }
        const boxes = texts.map((t) => ({ t, b: t.getBoundingClientRect() }));
        for (const { t, b } of boxes)
          if (b.left < safe || b.right > w - safe || b.top < 0 || b.bottom > h)
            out.push(`text near/over edge: "${t.textContent}" [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}]`);
        return out;
      },
      { svg, w, h, safe },
    );
    const png = await page.screenshot({ omitBackground: transparent });
    return { png, issues };
  }
  return { shoot, close: () => browser.close() };
}
