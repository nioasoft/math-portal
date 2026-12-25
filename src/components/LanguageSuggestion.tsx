'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from '@/i18n/navigation';
import { localeConfig, locales, type Locale } from '@/i18n/config';
import { getLocalizedPath } from '@/lib/seo';

const DISMISSED_KEY = 'language_suggestion_dismissed';

/** Written in the visitor's language, not the page's: they may not read the page. */
const copy: Record<Locale, { cta: string; close: string }> = {
  he: { cta: 'לצפייה בעמוד בעברית', close: 'סגירה' },
  en: { cta: 'View this page in English', close: 'Close' },
  ar: { cta: 'عرض هذه الصفحة بالعربية', close: 'إغلاق' },
  de: { cta: 'Diese Seite auf Deutsch ansehen', close: 'Schließen' },
  es: { cta: 'Ver esta página en español', close: 'Cerrar' },
  ru: { cta: 'Открыть страницу на русском', close: 'Закрыть' },
  zh: { cta: '查看本页中文版', close: '关闭' },
};

function preferredLocale(): Locale | undefined {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split('-')[0];
    // Old browsers report Hebrew with its retired ISO code.
    const match = locales.find((locale) => locale === (base === 'iw' ? 'he' : base));
    if (match) return match;
  }
  return undefined;
}

/**
 * Replaces the automatic Accept-Language redirect: a visitor who opens a Hebrew
 * search result stays on it, and is offered their own language instead.
 */
export function LanguageSuggestion() {
  const locale = useLocale();
  const pathname = usePathname();
  const [suggested, setSuggested] = useState<Locale | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (localStorage.getItem(DISMISSED_KEY) || document.cookie.includes('NEXT_LOCALE=')) return;
      } catch {
        return;
      }
      const preferred = preferredLocale();
      if (preferred && preferred !== locale) setSuggested(preferred);
    }, 1200);
    return () => clearTimeout(timer);
  }, [locale]);

  const dismiss = () => {
    setSuggested(null);
    try { localStorage.setItem(DISMISSED_KEY, '1'); } catch { /* private mode: ask again next visit */ }
  };

  // A game owns the whole screen; nothing should float over its controls.
  if (!suggested || suggested === locale || /^\/play\/[^/]+$/.test(pathname)) return null;

  return (
    <div
      lang={suggested}
      dir={localeConfig[suggested].dir}
      className="fixed inset-x-4 top-20 z-[60] mx-auto flex w-fit max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xl print:hidden"
    >
      <Link
        href={getLocalizedPath(pathname, suggested)}
        onClick={dismiss}
        className="inline-flex min-h-11 items-center rounded-lg bg-orange-700 px-4 py-2 text-sm font-bold text-white hover:bg-orange-800"
      >
        {copy[suggested].cta}
      </Link>
      <button type="button" onClick={dismiss} aria-label={copy[suggested].close} className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
