import type { AbstractIntlMessages } from 'next-intl';

/**
 * Client bundles only need the strings client components read. Serialising the
 * full catalogue put ~260KB of messages (every game's SEO copy included) into
 * the HTML of every page, so the layout ships this base set and heavier routes
 * add what they use through `<ExtraClientMessages>`.
 */
type Messages = Record<string, unknown>;

const isGameBlock = (value: unknown): value is Messages =>
  typeof value === 'object' && value !== null && 'instructions' in value;

function pickPath(source: Messages, path: string): Messages {
  const [head, ...rest] = path.split('.');
  const value = source[head];
  if (value === undefined) throw new Error(`Unknown client message path "${path}"`);
  return { [head]: rest.length ? pickPath(value as Messages, rest.join('.')) : value };
}

function merge(target: Messages, extra: Messages): Messages {
  const out = { ...target };
  for (const [key, value] of Object.entries(extra)) {
    const current = out[key];
    out[key] =
      current && value && typeof current === 'object' && typeof value === 'object' && !Array.isArray(value)
        ? merge(current as Messages, value as Messages)
        : value;
  }
  return out;
}

/** Strings used by the site chrome and by components that appear on most pages. */
export function baseClientMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  const all = messages as Messages;
  const games3d = Object.fromEntries(
    Object.entries(all.games3d as Messages).filter(([, value]) => !isGameBlock(value)),
  );
  return {
    common: all.common,
    cookies: all.cookies,
    blog: all.blog,
    games: all.games,
    games3d,
    meta: { breadcrumb: (all.meta as Messages).breadcrumb },
  } as AbstractIntlMessages;
}

/** Base set plus dotted paths, e.g. `worksheet` or `games3d.tenFrame`. */
export function clientMessagesWith(messages: AbstractIntlMessages, paths: readonly string[]): AbstractIntlMessages {
  return paths.reduce<Messages>(
    (acc, path) => merge(acc, pickPath(messages as Messages, path)),
    baseClientMessages(messages) as Messages,
  ) as AbstractIntlMessages;
}
