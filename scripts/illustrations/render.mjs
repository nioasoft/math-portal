/**
 * Renders every site illustration from code.
 *
 *   npm run images                       everything
 *   npm run images -- --only=blog        blog | og | brand
 *   npm run images -- --slug=long-division-steps --locale=he,en
 *   npm run images -- --out=/tmp/preview write elsewhere (keeps the public/ layout)
 *   npm run images -- --sheet=/tmp/x.png also write a contact sheet of the blog set
 *
 * Fonts come from the @fontsource-variable devDependencies (Assistant, Noto Sans
 * Arabic, Nunito, Noto Sans SC). Chromium is Playwright's; set CHROMIUM_PATH to
 * use another binary.
 *
 *   lib/     design tokens, SVG helpers, character rig, props, browser host
 *   scenes/  one composition per article + og.mjs + brand.mjs
 *   copy/    on-image text per locale, alt.mjs for alt text
 *
 * After changing alt text run `node scripts/illustrations/sync-content.mjs`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { LOCALES, NOTATION } from './lib/theme.mjs';
import { document, localizeSigns, makeCtx } from './lib/svg.mjs';
import { openStudio } from './lib/browser.mjs';
import { blogScenes } from './scenes/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const only = args.only ? args.only.split(',') : ['blog', 'og', 'brand'];
const locales = args.locale ? args.locale.split(',') : LOCALES;
const slugs = args.slug ? args.slug.split(',') : Object.keys(blogScenes);
const OUT = args.out ? path.resolve(args.out) : ROOT;

// Guard: the notation used in pictures must match the app.
const src = fs.readFileSync(path.join(ROOT, 'src/lib/math-notation.ts'), 'utf8');
for (const [l, n] of Object.entries(NOTATION))
  if (!src.includes(`${l}: { division: '${n.division}', multiplication: '${n.multiplication}', `) || !src.includes(`decimal: '${n.decimal}', thousands: '${n.thousands}' }`))
    throw new Error(`NOTATION.${l} in scripts/illustrations/lib/theme.mjs is out of sync with src/lib/math-notation.ts`);

const copy = Object.fromEntries(await Promise.all(LOCALES.map(async (l) => [l, (await import(`./copy/${l}.mjs`)).copy])));
const studio = await openStudio();
let problems = 0;
let bytes = 0;

async function save(rel, buf) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  bytes += buf.length;
}
const report = (name, issues) => {
  for (const i of issues) { problems++; console.warn(`  ! ${name}: ${i}`); }
};

/** Encode at the best quality that stays under `max` bytes. */
async function fit(make, max, q = 88) {
  let buf;
  do { buf = await make(q); q -= 5; } while (buf.length > max && q > 40);
  return buf;
}

const thumbs = [];
if (only.includes('blog'))
  for (const locale of locales)
    for (const slug of slugs) {
      const ctx = makeCtx(locale, copy[locale].blog[slug]);
      const { png, issues } = await studio.shoot(localizeSigns(document(blogScenes[slug](ctx), 1200, 675), locale));
      report(`${locale}/${slug}`, issues);
      const base = await sharp(png).resize(1200, 675, { kernel: 'lanczos3' }).png().toBuffer();
      const webp = await fit((quality) => sharp(base).webp({ quality, effort: 6, smartSubsample: true }).toBuffer(), 70 * 1024);
      await save(`public/images/blog/${locale}/${slug}.webp`, webp);
      if (args.sheet) thumbs.push(await sharp(base).resize(480, 270).toBuffer());
    }

if (args.sheet && thumbs.length) {
  const cols = Number(args.cols ?? 4);
  const rows = Math.ceil(thumbs.length / cols);
  await sharp({ create: { width: cols * 488 + 8, height: rows * 278 + 8, channels: 3, background: '#fff' } })
    .composite(thumbs.map((input, i) => ({ input, left: 8 + (i % cols) * 488, top: 8 + Math.floor(i / cols) * 278 })))
    .png().toFile(path.resolve(args.sheet));
}

if (only.includes('og') || only.includes('brand')) {
  const { renderOg, renderBrand } = await import('./scenes/social.mjs');
  if (only.includes('og')) await renderOg({ studio, copy, locales, save, report, fit });
  if (only.includes('brand')) await renderBrand({ studio, save, fit });
}

await studio.close();
console.log(`Done: ${(bytes / 1048576).toFixed(2)} MB written${problems ? `, ${problems} layout warning(s)` : ''}.`);
if (problems) process.exitCode = 1;
