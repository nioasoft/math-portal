'use client';

import { useCallback, useEffect, useState } from 'react';

interface WorksheetGeneratorOptions<S, P> {
    defaults: S;
    /** Must accept any query string and fall back to safe values. */
    parse: (params: URLSearchParams) => S;
    /** Only the generator's own parameters; `null` removes one from the URL. */
    toParams: (settings: S) => Record<string, string | null>;
    create: (settings: S) => P[];
}

/** Merge worksheet settings into a query string, keeping unrelated parameters such as utm_*. */
export function mergeSearch(search: string, values: Record<string, string | null>): string {
    const params = new URLSearchParams(search);
    for (const [key, value] of Object.entries(values)) {
        if (value === null) params.delete(key);
        else params.set(key, value);
    }
    const query = params.toString();
    return query ? `?${query}` : '';
}

/** The value of `key` when it is one of `allowed`, otherwise `fallback`. */
export function pickParam<T extends string>(params: URLSearchParams, key: string, allowed: readonly T[], fallback: T): T {
    return allowed.find(value => value === params.get(key)) ?? fallback;
}

/**
 * Settings and problems of a worksheet generator, mirrored in the URL.
 *
 * The query string is read in an effect rather than with `useSearchParams`, which would replace the
 * whole statically rendered page (h1 and article included) by its Suspense fallback. Random problems
 * must be created after hydration for the same reason, so both happen together.
 */
export function useWorksheetGenerator<S, P>({ defaults, parse, toParams, create }: WorksheetGeneratorOptions<S, P>): {
    settings: S;
    problems: P[];
    update: (next: Partial<S>) => void;
    regenerate: () => void;
} {
    const [state, setState] = useState<{ settings: S; problems: P[] }>({ settings: defaults, problems: [] });

    useEffect(() => {
        const load = () => {
            const settings = parse(new URLSearchParams(window.location.search));
            setState({ settings, problems: create(settings) });
        };
        load();
        window.addEventListener('popstate', load);
        return () => window.removeEventListener('popstate', load);
        // `parse` and `create` are pure; only a URL change should replace the sheet.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const update = useCallback((next: Partial<S>) => {
        const requested = { ...state.settings, ...next };
        const values = toParams(requested);
        // Round-trip through the URL format so the screen and the shared link can never disagree.
        const search = mergeSearch('', values);
        const settings = parse(new URLSearchParams(search));
        setState({ settings, problems: create(settings) });
        window.history.replaceState(null, '', `${window.location.pathname}${mergeSearch(window.location.search, toParams(settings))}${window.location.hash}`);
    }, [state.settings, parse, toParams, create]);

    const regenerate = () => setState(current => ({ ...current, problems: create(current.settings) }));

    return { settings: state.settings, problems: state.problems, update, regenerate };
}
