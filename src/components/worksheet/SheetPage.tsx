'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import type { DocumentSettings } from './WorksheetSettings';

const A4_WIDTH_PX = (210 * 96) / 25.4;

/**
 * Shrinks the A4 preview to its container. Until the width is measured the CSS
 * breakpoints in worksheet.css apply, so the static HTML does not jump on phones.
 */
export function SheetPreview({ toolbar, children }: { toolbar?: ReactNode; children: ReactNode }) {
    const container = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState<number>();
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / A4_WIDTH_PX)));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return (
        <div className="worksheet-document" ref={container}>
            {toolbar}
            <div className="worksheet-preview" style={scale === undefined ? undefined : { zoom: scale }}>{children}</div>
        </div>
    );
}

interface SheetPageProps {
    title: string;
    instruction?: string;
    /** Printed at the top corner instead of the default "Practice Sheet". */
    kicker?: string;
    variant: string;
    answers?: boolean;
    /** Name and date lines. */
    personal?: boolean;
    /** Prints the child's name instead of an empty line. */
    name?: string;
    density?: DocumentSettings['density'];
    /** No heading: covers and certificates draw their own. */
    bare?: boolean;
    page: number;
    pages: number;
    children: ReactNode;
}

/** One physical A4 page. */
export function SheetPage({ title, instruction, kicker, variant, answers = false, personal = !answers, name, density, bare, page, pages, children }: SheetPageProps) {
    const t = useTranslations('worksheet');
    return (
        <section className={`worksheet-page worksheet-${variant}`} data-answers={answers} data-density={density}>
            {!bare && <header className="worksheet-page-header">
                <div className="worksheet-page-kicker"><span>{kicker ?? (answers ? t('print.answerKey') : t('print.title'))}</span><bdi>tirgul.net</bdi></div>
                <p className="worksheet-page-title">{title}</p>
                {instruction && <p>{instruction}</p>}
                {personal && <div className="worksheet-personal"><span>{t('print.name')} {name ? <bdi>{name}</bdi> : <i />}</span><span>{t('print.date')} <i /></span></div>}
            </header>}
            <div className="worksheet-exercises">{children}</div>
            <footer className="worksheet-page-footer"><span>{t('print.copyright')}</span><span>{t('document.page', { page, pages })}</span></footer>
        </section>
    );
}
