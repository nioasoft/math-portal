import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { clientMessagesWith } from '@/i18n/clientMessages';

/** Makes extra message paths available to the client components below it. */
export async function ExtraClientMessages({ locale, paths, children }: {
  locale: string;
  paths: readonly string[];
  children: React.ReactNode;
}) {
  const messages = await getMessages({ locale });
  return (
    <NextIntlClientProvider locale={locale} messages={clientMessagesWith(messages, paths)}>
      {children}
    </NextIntlClientProvider>
  );
}
