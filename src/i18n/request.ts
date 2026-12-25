import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale, type Locale } from './config';

export default getRequestConfig(async ({ requestLocale }) => {
  // This typically corresponds to the `[locale]` segment
  let locale = await requestLocale;

  // Ensure that a valid locale is used
  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }

  // Load all message files and merge them
  const common = (await import(`../../messages/${locale}/common.json`)).default;
  const home = (await import(`../../messages/${locale}/home.json`)).default;
  const math = (await import(`../../messages/${locale}/math.json`)).default;
  const curriculum = (await import(`../../messages/${locale}/curriculum.json`)).default;
  const worksheet = (await import(`../../messages/${locale}/worksheet.json`)).default;
  const games = (await import(`../../messages/${locale}/games.json`)).default;
  const games3d = (await import(`../../messages/${locale}/games3d.json`)).default;
  const meta = (await import(`../../messages/${locale}/meta.json`)).default;
  const about = (await import(`../../messages/${locale}/about.json`)).default;
  const blog = (await import(`../../messages/${locale}/blog.json`)).default;
  const help = (await import(`../../messages/${locale}/help.json`)).default;
  const privacy = (await import(`../../messages/${locale}/privacy.json`)).default;
  const cookies = (await import(`../../messages/${locale}/cookies.json`)).default;
  const editorial = (await import(`../../messages/${locale}/editorial.json`)).default;
  const landing = (await import(`../../messages/${locale}/landing.json`)).default;

  return {
    locale,
    messages: {
      common,
      home,
      math,
      curriculum,
      worksheet,
      games,
      games3d,
      meta,
      about,
      blog,
      help,
      privacy,
      cookies,
      editorial,
      landing,
    },
  };
});
