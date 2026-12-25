import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { buildFeedbackEmail, parseFeedback } from '@/lib/feedback';

const RECIPIENT = process.env.FEEDBACK_EMAIL ?? 'benatia.asaf@gmail.com';

function generateFeedbackId(): string {
    const date = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `FB-${date}-${random}`;
}

/** Errors are codes, not sentences: the form shows its own localized message. */
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return fail('invalid', 400);
    }
    const feedback = parseFeedback(body);
    if (!feedback) return fail('invalid', 400);

    // Read per request: constructing Resend at module scope without a key made
    // `next build` fail in every environment that lacks the secret.
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.error('Feedback received but RESEND_API_KEY is not configured');
        return fail('unavailable', 503);
    }

    try {
        const feedbackId = generateFeedbackId();
        const { error } = await new Resend(apiKey).emails.send({
            from: 'תרגול <onboarding@resend.dev>',
            to: RECIPIENT,
            ...(feedback.email ? { replyTo: feedback.email } : {}),
            ...buildFeedbackEmail(feedback, feedbackId),
        });
        if (error) {
            console.error('Resend error:', error);
            return fail('send_failed', 502);
        }
        return NextResponse.json({ success: true, feedbackId });
    } catch (error) {
        console.error('Feedback API error:', error);
        return fail('send_failed', 500);
    }
}
