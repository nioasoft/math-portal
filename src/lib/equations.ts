// "5: 7 × 5" is a sentence colon followed by an equation; as division, ":" has a space before it or none at all.
const OPERATOR = '(?:[+−×·÷=<>≈]|(?<=\\s):|:(?=\\d))';
/** A run that starts and ends with a number (or bracket) and has at least one operator in between. */
const EQUATION = new RegExp(`([(]?\\d[\\d.,/%()\\s\\u00a0]*(?:${OPERATOR}\\s*[(]?(?:\\d[\\d.,/%()\\u00a0]*|_+|\\?)\\s*)+)`, 'g');

/** Splits text into [text, equation, text, equation, …]; joined back together it is unchanged. */
export function splitEquations(text: string): string[] {
    return text.split(EQUATION).flatMap((part, index, parts) => {
        if (index % 2 === 1) return [part.replace(/[\s.,]+$/, '')];
        // Trailing spaces and sentence punctuation of the previous equation belong to this text.
        const previous = parts[index - 1] ?? '';
        return [previous.slice(previous.replace(/[\s.,]+$/, '').length) + part];
    });
}
