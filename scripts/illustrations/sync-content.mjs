/**
 * Points every blog article at its localised illustration and writes `imageAlt`.
 * Edits are line-based so the hand-kept JSON formatting survives. Safe to re-run.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES } from './lib/theme.mjs';
import { alt } from './copy/alt.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let n = 0;
for (const locale of LOCALES)
  for (const [slug, byLocale] of Object.entries(alt)) {
    const file = path.join(ROOT, 'content/blog', locale, `${slug}.json`);
    const src = fs.readFileSync(file, 'utf8');
    if (!/^ {2}"image": ".*",$/m.test(src)) throw new Error(`No image line in ${file}`);
    const out = src
      .replace(/^ {2}"imageAlt": .*\r?\n/m, '')
      .replace(/^ {2}"image": ".*",$/m, () => `  "image": "/images/blog/${locale}/${slug}.webp",\n  "imageAlt": ${JSON.stringify(byLocale[locale])},`);
    const parsed = JSON.parse(out);
    if (parsed.imageAlt !== byLocale[locale] || !fs.existsSync(path.join(ROOT, 'public', parsed.image))) throw new Error(`Bad result for ${file}`);
    if (out !== src) { fs.writeFileSync(file, out); n++; }
  }
console.log(`Updated ${n} article(s).`);
