import { splitEquations } from '@/lib/equations';

/**
 * Copy with equations isolated left-to-right. Without it, "52 − 27 = 25" inside a
 * Hebrew or Arabic sentence is displayed back to front.
 */
export function MathText({ children }: { children: string }) {
    return splitEquations(children).map((part, index) => (index % 2 ? <bdi key={index} dir="ltr">{part}</bdi> : part));
}
