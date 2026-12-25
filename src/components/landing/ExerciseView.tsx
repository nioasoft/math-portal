'use client';

import { useLocale, useTranslations } from 'next-intl';
import { localeConfig, type Locale } from '@/i18n/config';
import { formatFixed, formatNumber, getMathNotation, operatorSymbol } from '@/lib/math-notation';
import { UNKNOWN, type Exercise, type Token } from '@/lib/landing/exercises';
import type { WorksheetTopic } from '@/lib/landing/worksheets';

const isUnknown = (token: Token) => token.t === 'blank' || (token.t === 'frac' && token.n === UNKNOWN);

/** Renders tokens in reading order. `fill` is what goes into the box when answers are shown. */
export function Tokens({ tokens, fill }: { tokens: Token[]; fill?: Token[] }) {
    const locale = useLocale() as Locale;
    const t = useTranslations('landing.sheet');
    const box = fill ? <b className="sheet-answer"><Tokens tokens={fill} /></b> : <i className="sheet-box" />;

    return tokens.map((token, index) => {
        switch (token.t) {
            case 'num': {
                const next = tokens[index + 1];
                const percent = next?.t === 'op' && next.v === '%' ? `${getMathNotation(locale).percentGap}%` : '';
                return <bdi key={index}>{token.digits ? formatFixed(token.v, token.digits, locale) : formatNumber(token.v, locale)}{percent}</bdi>;
            }
            case 'op': return token.v === '%' ? null : <span key={index}>{operatorSymbol(token.v, locale)}</span>;
            case 'blank': return <span key={index}>{box}</span>;
            case 'word': return <span key={index} className="sheet-word">{t(token.v)}</span>;
            case 'frac': return (
                <span key={index} className="sheet-mixed" dir="ltr">
                    {token.whole && <span>{token.whole}</span>}
                    {/* The slash is for screen readers, copy-paste and crawlers; the bar is drawn. */}
                    <span className="sheet-fraction"><span>{isUnknown(token) ? box : token.n}</span><span className="sr-only">/</span><span>{token.d}</span></span>
                </span>
            );
        }
    });
}

export function ExerciseView({ exercise: { question, answer }, layout, answers }: {
    exercise: Exercise;
    layout: WorksheetTopic['layout'];
    answers: boolean;
}) {
    const locale = useLocale() as Locale;
    const t = useTranslations('landing.sheet');
    const { dir } = localeConfig[locale];
    const result = answers
        ? <b className="sheet-answer" dir={answer.some((token) => token.t === 'word') ? dir : 'ltr'}><Tokens tokens={answer} /></b>
        : answer.some((token) => token.t === 'op' && token.v === '%')
            ? <><i className="sheet-line" /><span>=</span><i className="sheet-line" /><span>%</span></>
            : <i className="sheet-line" />;

    const [first, operator, second] = question;
    if (layout === 'column' && first.t === 'num' && operator.t === 'op' && second?.t === 'num') {
        return (
            <div className="sheet-column" dir="ltr">
                <span><Tokens tokens={[first]} /></span>
                <span><span>{operatorSymbol(operator.v, locale)}</span><Tokens tokens={[second]} /></span>
                <span className="sr-only">=</span>
                <span className="sheet-column-result">{answers && result}</span>
            </div>
        );
    }

    if (question.some(isUnknown)) {
        return <div className="sheet-row" dir="ltr"><Tokens tokens={question} fill={answers ? answer : undefined} /></div>;
    }

    const word = question.find((token) => token.t === 'word');
    if (word?.t === 'word' && word.v !== 'of') {
        return (
            <div>
                <div className="sheet-row" dir="ltr"><Tokens tokens={question.slice(0, 1)} /><span>≈</span>{result}</div>
                <small className="sheet-caption" dir={dir}>{t(word.v)}</small>
            </div>
        );
    }

    if (word) {
        // "25% of 80": a phrase, so it follows the language's direction and, in Chinese, its word order.
        const at = question.indexOf(word);
        const [part, whole] = [question.slice(0, at), question.slice(at + 1, -1)];
        const phrase = locale === 'zh' ? [...whole, word, ...part] : [...part, word, ...whole];
        return <div className="sheet-row" dir={dir}><Tokens tokens={phrase} /><span>=</span>{result}</div>;
    }

    return <div className="sheet-row" dir="ltr"><Tokens tokens={question} />{result}</div>;
}

/** Numbered exercises filling the body of a printed page. */
export function ExerciseList({ exercises, offset = 0, layout, answers }: { exercises: Exercise[]; offset?: number; layout: WorksheetTopic['layout']; answers: boolean }) {
    return (
        <ol className="worksheet-grid" start={offset + 1}>
            {exercises.map((exercise, index) => (
                <li key={exercise.id} className="worksheet-problem">
                    <span className="worksheet-number" aria-hidden="true">{offset + index + 1}</span>
                    <ExerciseView exercise={exercise} layout={layout} answers={answers} />
                </li>
            ))}
        </ol>
    );
}
