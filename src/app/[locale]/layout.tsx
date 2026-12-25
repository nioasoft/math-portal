import { DiscoveryTracking } from '@/components/DiscoveryTracking';
import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Assistant, Noto_Sans_Arabic, Noto_Sans_SC, Inter } from "next/font/google";
import "../globals.css";
import { PWAInstallBanner } from "@/components/PWAInstallBanner";
import { CookieConsent } from "@/components/CookieConsent";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { GoogleAdsense } from "@/components/GoogleAdsense";
import { locales, localeConfig, defaultLocale, type Locale } from "@/i18n/config";
import { BASE_URL, getSiteName } from "@/lib/seo";
import { baseClientMessages } from "@/i18n/clientMessages";
import { buildSiteJsonLd } from "@/lib/structuredData";
import { JsonLd } from "@/components/JsonLd";
import { LanguageSuggestion } from "@/components/LanguageSuggestion";
import { toHreflang } from "@/lib/seo";

const assistant = Assistant({
  subsets: ["latin", "hebrew"],
  display: "swap",
  variable: "--font-assistant",
  weight: ["400", "500", "600", "700", "800"],
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-noto-arabic",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

// Simplified Chinese: Google only exposes a `latin` subset here, but the
// generated CSS still carries every CJK slice behind its own unicode-range.
const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-sc",
  weight: ["400", "500", "700", "900"],
});

export const viewport: Viewport = {
  themeColor: "#f97316",
  width: "device-width",
  initialScale: 1,
};

const fontByLocale: Record<Locale, string> = {
  he: `font-locale-he ${assistant.variable}`,
  ar: `font-locale-ar ${notoSansArabic.variable}`,
  en: `font-locale-latin ${inter.variable}`,
  de: `font-locale-latin ${inter.variable}`,
  es: `font-locale-latin ${inter.variable}`,
  ru: `font-locale-latin ${inter.variable}`,
  zh: `font-locale-zh ${notoSansSC.variable}`,
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  // Validate locale
  if (!locales.includes(locale as Locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });
  const siteName = getSiteName(locale as Locale);
  const ogLocale = localeConfig[locale as Locale].locale;
  const canonicalUrl = locale === defaultLocale ? BASE_URL : `${BASE_URL}/${locale}`;

  return {
    title: {
      default: t('site.title'),
      template: `%s | ${siteName}`,
    },
    description: t('site.description'),
    keywords: t('site.keywords'),
    manifest: `/${locale}/manifest.json`,
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: siteName,
    },
    formatDetection: {
      telephone: false,
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "32x32" },
        { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/icons/icon-72.png", sizes: "72x72", type: "image/png" },
        { url: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
        { url: "/icons/icon-144.png", sizes: "144x144", type: "image/png" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-384.png", sizes: "384x384", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    openGraph: {
      title: t('site.title'),
      description: t('site.description'),
      url: canonicalUrl,
      siteName: siteName,
      locale: ogLocale,
      type: "website",
      images: [
        {
          url: "https://www.tirgul.net/opengraph-image.jpg",
          width: 1424,
          height: 752,
          alt: t('site.title'),
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
    twitter: {
      card: 'summary_large_image',
      title: t('site.title'),
      description: t('site.description'),
      images: ['https://www.tirgul.net/opengraph-image.jpg'],
    },
    other: {
      "mobile-web-app-capable": "yes",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  const messages = await getMessages();
  // Type assertion for accessing nested message properties
  const metaMessages = messages.meta as { site?: { description?: string } } | undefined;
  const siteDescription = metaMessages?.site?.description || "Educational math worksheets portal for grades 1-6";

  const { dir } = localeConfig[locale as Locale];
  const fontVar = fontByLocale[locale as Locale];

  return (
    <html lang={toHreflang(locale as Locale)} dir={dir} className={fontVar}>
      <head>
        <JsonLd data={buildSiteJsonLd(locale as Locale, siteDescription)} />
      </head>
      <body
        className={`${fontVar} antialiased font-sans bg-slate-50 text-slate-900`}
      >
        <NextIntlClientProvider messages={baseClientMessages(messages)}>
          <DiscoveryTracking />
          {children}
          <PWAInstallBanner />
          <CookieConsent />
          <LanguageSuggestion />
        </NextIntlClientProvider>
        {/* Conditional scripts - load only after consent */}
        <GoogleAnalytics locale={locale} />
        <GoogleAdsense />
      </body>
    </html>
  );
}
