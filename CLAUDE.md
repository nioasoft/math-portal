# Math Portal (תרגול / דפי עבודה חכמים)

Next.js App Router, static-first, React Compiler on. Two product surfaces for grades 1–6:
**printable worksheets** and **browser math games**. Hebrew is the default locale
(`defaultLocale: 'he'`, `localePrefix: 'as-needed'` — `/he/…` is served at `/…`), with
7 locales total: `he, en, ar, de, es, ru, zh` (`src/i18n/config.ts`).

- **The worksheet deliverable is print**: A4 via `print:` Tailwind utilities and `@media print`
  in `globals.css` — check the print preview, not just the screen.
- **Never hardcode math symbols.** Division, decimal and thousands separators are per-locale in
  `src/lib/math-notation.ts` (a `Record<Locale, …>`), as are the multiplication sign (`·` in de
  and ru, `×` elsewhere) and the gap before `%`. `:` for division is Israeli notation
  (`he`, plus `de`); `en, ar, es, ru, zh` use `÷`. zh follows mainland primary-school notation:
  `÷`, decimal `.`, thousands `,`.
- Worksheet generators are client components in `src/components/worksheet/`: problem engine
  (`src/lib/math-engine.ts`, `word-problem-engine.ts`, `generators.ts`) + `useWorksheetParams`
  (settings live in the URL) + `WorksheetWorkspace` (toolbar) + `WorksheetDocument` (A4 pages).
  Their routes sit in the `(generators)` route group, which adds the header and footer.
- **Landing pages** (one intent per URL) are data-driven: `src/lib/landing/worksheets.ts` lists the
  ready-made sheets (`/worksheet/[slug]`), `exercises.ts` generates them from a seed, `hubs.ts`
  drives `/multiplication-table/[n]`, `/play/grade/[grade]` and `/play/topic/[topic]`. Copy is
  `content/landing/{locale}/*.json`; `content.test.ts` checks it (`LANDING_LOCALE=xx` for one).
  Adding a sheet = one entry in `worksheets.ts` + a generator case + copy in all 7 locales.
- **Activities**: `/workbook` (+ `/workbook/grade-[n]`), `/printables` (+ 7 slugs) and `/daily`. Contents of each grade's
  workbook are in `src/lib/landing/workbooks.ts`, puzzle generators in `printables.ts`, the daily challenge and its streak
  (localStorage only) in `daily.ts`; copy is `content/landing/{locale}/activities.json`, UI text `landing.activities`.
  `e2e/activities.spec.ts` checks that every printed page fits A4 in all 7 locales: run it after changing a sheet.
- Grade ids are the numeric strings `'1'`–`'6'` (`GRADE_IDS` in `src/lib/curriculum.ts`).
  The Hebrew labels in `curriculum.ts` are a fallback; what renders comes from
  `messages/{locale}/curriculum.json`.
- Blog and help content is **JSON on disk**, not TS: `content/{blog,help}/{locale}/*.json`,
  read by `src/lib/content.ts` with `locale → en → he` fallback. A locale without
  content serves English and is marked `noindex` (all 7 have content today). Links inside the
  HTML are written without a locale prefix; `renderArticleHtml` adds it.
- Fonts are per-locale in `fontByLocale` (`src/app/[locale]/layout.tsx`): Assistant (he),
  Noto Sans Arabic (ar), Inter (en/de/es/ru), Noto Sans SC (zh).

## Games

- `src/lib/games3d/` is a **hand-rolled vanilla three.js** engine (`three ^0.180.0`) — not
  react-three-fiber. 53 registry games; each is a folder under `src/lib/games3d/games/<id>/`,
  registered in `games/index.ts`, lazy-loaded via `games/loaders.ts`, and rendered through
  `src/components/games3d/Game3DShell.tsx`. Shared helpers live in `games3d/kit/`, engine
  plumbing (renderer, resize, audio, dispose) in `games3d/engine/`.
- 3 legacy 2D quiz games (`/play/math|fractions|percentage`) run on a separate engine,
  `src/lib/game/game-engine.ts`.
- Adding a game means touching all four places above plus copy in `messages/{locale}/games3d.json`
  under that game's id (`title, description, instructions, prompt, correct, seo{…}`).

## i18n

- Every page is static: the UI language comes only from the URL, never from a cookie or
  `Accept-Language` (`LanguageSuggestion` offers a switch instead). Client components receive
  only the namespaces in `src/i18n/clientMessages.ts`; a page that needs more wraps its client
  part in `<ExtraClientMessages paths={[…]}>`, otherwise it shows raw keys.
- Equations inside Hebrew or Arabic copy go through `<MathText>`, or they display back to front.
- 15 namespace files per locale in `messages/{locale}/`; `npm run i18n:check` enforces key
  parity, topic labels and per-game `seo` blocks. Run it after any copy change.
- `games.json` and `home.json` are plain 2-space JSON and safe to rewrite with a script.
  **`games3d.json` is hand-formatted** (inline `{ "q": …, "a": … }` objects in `faqs` arrays),
  so a JSON round-trip reformats the whole file — edit it surgically.
- CJK writes no inter-word space, so a `{gap}` separator between adjacent `t()` calls comes
  from `scriptTypography[locale]`. JSX drops children of void elements, so it can never sit
  next to a `<br />`.
- `Record<Locale, …>` is the compile gate for a new locale (`fontByLocale`, `math-notation`,
  the maps in `src/lib/seo.ts` and `src/lib/games3d/seo.ts`, `scriptTypography`). `localeConfig`
  in `src/i18n/config.ts` is a plain literal, so TS will *not* catch an omission there.

## Images

- **Raster images: use Codex image generation first**, always — not Higgsfield. If Codex is not
  available in the session, say so rather than switching to another generator.
- Blog and share images are drawn in code, one per language: `scripts/illustrations/`
  (`npm run images`; text in `copy/`, alt text in `copy/alt.mjs`, then `sync-content.mjs`).
- High-quality hand-built SVG illustration is equally welcome and needs no generator. It is the
  right choice whenever an image carries text or maths, since every locale gets its own version.

## Commands

- `npm run build` — already passes `--webpack`; **Turbopack builds hang.** Dev is Turbopack:
  `PORT=3100 npm run dev`.
- `npm run test` (vitest; the 80/80/70/80 coverage thresholds apply only to games3d),
  `npm run lint`, `npm run i18n:check`, `npm run e2e` (Playwright against :3100),
  `npm run perf:games3d` (needs `PERF_URL=http://localhost:3100/play/canary-dev`).
