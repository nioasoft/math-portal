/** Slug → composition. A new article needs a scene here and copy in every locale. */
const slugs = [
  'card-games-math', 'check-homework-guide', 'dyscalculia-signs', 'fractions-made-easy', 'geometry-in-real-life',
  'grade-1-math-goals', 'grade-4-fractions', 'homework-struggles', 'long-division-steps', 'math-anxiety-tips',
  'math-games-at-home', 'metric-system-guide', 'my-child-hates-math', 'overcoming-multiplication-fear', 'percentage-shopping',
  'prep-for-junior-high', 'summer-vacation-math', 'table-multiplication-hacks', 'word-problems-strategies',
];
export const blogScenes = Object.fromEntries(await Promise.all(slugs.map(async (s) => [s, (await import(`./${s}.mjs`)).scene])));
