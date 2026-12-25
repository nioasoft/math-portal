const LRI = '\u2066'; // LEFT-TO-RIGHT ISOLATE
const PDI = '\u2069'; // POP DIRECTIONAL ISOLATE

/** A number (`12`, `0.45`, `3/4`, `3:45`, `25%`) or the `?` that stands for the unknown. */
const TERM = String.raw`(?:\d+(?:[.,:/]\d+)*%?|\?)`;
const OPERATOR = String.raw`[+\-−×÷:=<>≈]`;
const EXPRESSION = new RegExp(String.raw`${TERM}(?:\s*${OPERATOR}\s*${TERM})+`, 'g');

/**
 * Keeps arithmetic left-to-right inside Hebrew and Arabic sentences. Operators are
 * direction-neutral, so without an isolate the bidi algorithm lays `85 − 19` out as
 * `19 − 85` in a right-to-left line — a different problem from the one graded.
 */
export function isolateMath(text: string): string {
  return text.replace(EXPRESSION, (expression) => `${LRI}${expression}${PDI}`);
}
