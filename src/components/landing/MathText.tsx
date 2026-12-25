// "5: 7 × 5" is a sentence colon followed by an equation; as division, ":" has a space before it or none at all.
const OPERATOR = '(?:[+−×·÷=<>≈]|(?<=\\s):|:(?=\\d))';
/** A run that starts and ends with a number (or bracket) and has at least one operator in between. */
const EQUATION = new RegExp(`([(]?\\d[\\d.,/%()\\s\\u00a0]*(?:${OPERATOR}\\s*[(]?(?:\\d[\\d.,/%()\\u00a0]*|_+)\\s*)+)`, 'g');

/**
 * Copy with equations isolated left-to-right. Without it, "52 − 27 = 25" inside a
 * Hebrew or Arabic sentence is displayed back to front.
 */
export function MathText({ children }: { children: string }) {
    return children.split(EQUATION).map((part, index) => {
        if (index % 2 === 0) return part;
        // Trailing spaces and sentence punctuation belong to the surrounding text.
        const equation = part.replace(/[\s.,]+$/, '');
        return <span key={index}><bdi dir="ltr">{equation}</bdi>{part.slice(equation.length)}</span>;
    });
}
