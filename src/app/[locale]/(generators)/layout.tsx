import { setRequestLocale } from 'next-intl/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';

/** Site chrome around every worksheet generator, so none of them is a navigation dead end. */
export default async function GeneratorsLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <ExtraClientMessages locale={locale} paths={['worksheet']}>
      {/* The generator toolbar is the sticky element here, so the header scrolls away. */}
      <div className="[&>header]:static"><Header /></div>
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </ExtraClientMessages>
  );
}
