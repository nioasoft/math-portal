import FractionsGameClient from './FractionsGameClient';
import { QuizGamePage, quizMetadata } from '@/components/landing/QuizGamePage';
import type { Locale } from '@/i18n/config';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props) => quizMetadata((await params).locale, 'fractions');

export default async function FractionsGamePage({ params }: Props) {
    return <QuizGamePage locale={(await params).locale} quiz="fractions"><FractionsGameClient /></QuizGamePage>;
}
