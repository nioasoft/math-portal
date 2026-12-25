import { describe, expect, it } from 'vitest';
import { buildFeedbackEmail, MAX_FEEDBACK_LENGTH, parseFeedback } from '../feedback';

describe('feedback', () => {
  it('escapes markup in the email body', () => {
    const feedback = parseFeedback({ type: 'bug', message: '<img src=x onerror=alert(1)>' });
    const { html } = buildFeedbackEmail(feedback!, 'FB-1');
    expect(html).not.toContain('<img');
    expect(html).toContain('&#60;img');
  });

  it.each([
    null,
    {},
    { type: 'other', message: 'x' },
    { type: 'toString', message: 'x' },
    { type: 'bug', message: '   ' },
    { type: 'bug', message: 'x'.repeat(MAX_FEEDBACK_LENGTH + 1) },
    { type: 'bug', message: 'x', email: 'a@b' },
    { type: 'bug', message: { $gt: '' } },
  ])('rejects %j', (body) => expect(parseFeedback(body)).toBeNull());

  it('accepts an empty optional email', () => {
    expect(parseFeedback({ type: 'general', message: ' hi ', email: '' })).toEqual({ type: 'general', message: 'hi' });
  });
});
