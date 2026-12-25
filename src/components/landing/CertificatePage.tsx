'use client';

import { useTranslations } from 'next-intl';
import { SheetPage } from '@/components/worksheet/SheetPage';

export const CERTIFICATE_REASONS = ['workbook', 'tables', 'effort', 'progress'] as const;
export type CertificateReason = (typeof CERTIFICATE_REASONS)[number];

function Medal() {
    const points = Array.from({ length: 24 }, (_, i) => {
        const radius = i % 2 ? 40 : 47;
        const angle = (i * Math.PI) / 12;
        return `${(60 + radius * Math.sin(angle)).toFixed(1)},${(50 - radius * Math.cos(angle)).toFixed(1)}`;
    }).join(' ');
    return (
        <svg viewBox="0 0 120 140" aria-hidden="true" className="certificate-medal">
            <path d="M40 84 28 136l19-11 13 13 13-13 19 11-12-52z" fill="#fb923c" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" />
            <polygon points={points} fill="#fde047" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="60" cy="50" r="31" fill="#fffbeb" stroke="#c2410c" strokeWidth="1.5" />
            <path d="m60 29 6.2 13.4 14.6 1.8-10.8 10 2.9 14.4L60 61.4l-12.9 7.2L50 54.2l-10.8-10 14.6-1.8z" fill="#fb923c" />
        </svg>
    );
}

export function CertificatePage({ name, reason, page = 1, pages = 1 }: { name: string; reason: CertificateReason; page?: number; pages?: number }) {
    const t = useTranslations('landing.activities.certificate');
    return (
        <SheetPage title="" bare variant="certificate" personal={false} page={page} pages={pages}>
            <div className="certificate">
                <Medal />
                <p className="certificate-title">{t('title')}</p>
                <p>{t('presented')}</p>
                <p className="certificate-name">{name || '\u00a0'}</p>
                <p className="certificate-reason">{t(`reasons.${reason}`)}</p>
                <div className="certificate-lines"><span><i />{t('date')}</span><span><i />{t('signature')}</span></div>
            </div>
        </SheetPage>
    );
}
