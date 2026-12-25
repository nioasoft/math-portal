import MathGameClient from './MathGameClient';
import { QuizGamePage, quizMetadata } from '@/components/landing/QuizGamePage';
import type { Locale } from '@/i18n/config';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props) => quizMetadata((await params).locale, 'math');

export default async function MathGamePage({ params }: Props) {
    return <QuizGamePage locale={(await params).locale} quiz="math"><MathGameClient /></QuizGamePage>;
}
