'use client';

import { useState, type ReactNode } from 'react';
import { SheetPage, SheetPreview } from './SheetPage';
import { WorksheetSettings, type DocumentSettings } from './WorksheetSettings';

interface WorksheetDocumentProps<T> {
    title: string;
    instruction?: string;
    items: T[];
    perPage: number;
    variant: string;
    includeAnswers: boolean;
    renderPage: (items: T[], answers: boolean, offset: number) => ReactNode;
}

/** A single source of truth for screen preview and physical A4 pagination. */
export function WorksheetDocument<T>({ title, instruction, items, perPage, variant, includeAnswers, renderPage }: WorksheetDocumentProps<T>): React.ReactElement {
    const [settings, setSettings] = useState<DocumentSettings>({ title: '', name: '', limit: -1, density: 'standard', answersOnly: false });
    const compactSize = variant === 'geometry' ? 8 : variant === 'series' ? 10 : Math.floor(perPage * 1.5);
    const pageSize = settings.density === 'spacious' ? Math.max(2, Math.floor(perPage / 2)) : settings.density === 'compact' ? compactSize : perPage;
    const selected = settings.limit === -1 ? items.slice(0, pageSize) : settings.limit ? items.slice(0, settings.limit) : items;
    const pages = Array.from({ length: Math.ceil(selected.length / pageSize) }, (_, i) => selected.slice(i * pageSize, (i + 1) * pageSize));
    const answerKey = includeAnswers ? [true] : [];
    const versions = includeAnswers && settings.answersOnly ? answerKey : [false, ...answerKey];
    return (
        <SheetPreview toolbar={<WorksheetSettings settings={settings} onChange={setSettings} count={items.length} selectedCount={selected.length} perPage={pageSize} pages={pages.length} includeAnswers={includeAnswers} />}>
            {versions.flatMap(answers => pages.map((page, index) => (
                <SheetPage
                    key={`${answers}-${index}`}
                    title={settings.title.trim() || title}
                    instruction={instruction}
                    variant={variant}
                    answers={answers}
                    name={settings.name.trim()}
                    density={settings.density}
                    page={index + 1}
                    pages={pages.length}
                >
                    {renderPage(page, answers, index * pageSize)}
                </SheetPage>
            )))}
        </SheetPreview>
    );
}
