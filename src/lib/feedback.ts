const TYPE_LABELS = {
    general: 'משוב כללי',
    bug: 'דיווח על תקלה',
    suggestion: 'הצעה לשיפור',
} as const;

export interface Feedback {
    type: keyof typeof TYPE_LABELS;
    message: string;
    email?: string;
}

export const MAX_FEEDBACK_LENGTH = 5000;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/** Validates an untrusted request body; null means it must be rejected. */
export function parseFeedback(body: unknown): Feedback | null {
    if (typeof body !== 'object' || body === null) return null;
    const { type, message, email } = body as Record<string, unknown>;
    if (typeof type !== 'string' || !Object.hasOwn(TYPE_LABELS, type)) return null;
    if (typeof message !== 'string' || !message.trim() || message.length > MAX_FEEDBACK_LENGTH) return null;
    if (email !== undefined && email !== '' && (typeof email !== 'string' || email.length > 254 || !EMAIL.test(email))) return null;
    return { type: type as Feedback['type'], message: message.trim(), ...(email ? { email: email as string } : {}) };
}

const escapeHtml = (text: string) =>
    text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export function buildFeedbackEmail(feedback: Feedback, feedbackId: string): { subject: string; html: string } {
    const label = TYPE_LABELS[feedback.type];
    return {
        subject: `[${feedbackId}] משוב חדש: ${label}`,
        html: `
            <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #f97316;">משוב חדש מהאתר</h2>
                <p style="background: #fef3c7; padding: 10px; border-radius: 8px; display: inline-block;"><strong>מספר פנייה:</strong> ${feedbackId}</p>
                <p><strong>סוג הפנייה:</strong> ${label}</p>
                <p><strong>תיאור:</strong></p>
                <p style="background: #f3f4f6; padding: 15px; border-radius: 8px; white-space: pre-wrap;">${escapeHtml(feedback.message)}</p>
                ${feedback.email ? `<p><strong>אימייל לחזרה:</strong> ${escapeHtml(feedback.email)}</p>` : '<p><em>לא צוין אימייל לחזרה</em></p>'}
            </div>
        `,
    };
}
