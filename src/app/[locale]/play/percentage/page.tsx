import PercentageGameClient from './PercentageGameClient';
import { QuizGamePage, quizMetadata } from '@/components/landing/QuizGamePage';
import type { Locale } from '@/i18n/config';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props) => quizMetadata((await params).locale, 'percentage');

export default async function PercentageGamePage({ params }: Props) {
    return <QuizGamePage locale={(await params).locale} quiz="percentage"><PercentageGameClient /></QuizGamePage>;
}
