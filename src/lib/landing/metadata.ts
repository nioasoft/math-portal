import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { generateAlternates, generateOpenGraphMeta, generateTwitterMeta } from '@/lib/seo';

export function landingMetadata(locale: Locale, path: string, copy: { metaTitle: string; metaDescription: string }): Metadata {
  const { metaTitle: title, metaDescription: description } = copy;
  return {
    title,
    description,
    alternates: generateAlternates(path, locale),
    openGraph: generateOpenGraphMeta(locale, title, description, path),
    twitter: generateTwitterMeta(title, description),
  };
}
