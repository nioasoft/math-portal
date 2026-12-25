export type MathOperation = '+' | '-' | '*' | '/' | ':';
/** What a worksheet practises: one operation, or a pair of inverse operations mixed together. */
export type WorksheetOperation = '+' | '-' | '*' | ':' | '+-' | '*:';
/** 'all' follows the number range; '1-5' is the first half of the times tables. */
export type TimesTable = 'all' | '1-5' | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface ArithmeticSettings {
    operation: WorksheetOperation;
    range: number;
    /** Carrying/borrowing between columns, for + and −. */
    carry: 'any' | 'no' | 'yes';
    table: TimesTable;
    remainder: boolean;
    format: 'standard' | 'missing';
}

export interface WorksheetProblem extends MathProblem {
    /** Sum, difference, product, or whole-number quotient. */
    answer: number;
    /** Only non-zero for division with remainder. */
    remainder: number;
    /** The operand the pupil has to find, or null when the result is asked for. */
    missing: 'num1' | 'num2' | null;
}

export const ARITHMETIC_RANGES = [10, 20, 100, 1000, 10000, 100000, 1000000] as const;
export const TIMES_TABLES: readonly TimesTable[] = ['all', '1-5', 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const DEFAULT_ARITHMETIC: ArithmeticSettings = {
    operation: '+', range: 10, carry: 'any', table: 'all', remainder: false, format: 'standard',
};

const OPERATION_PARAMS: Record<string, WorksheetOperation> = {
    add: '+', sub: '-', mul: '*', div: ':', addsub: '+-', muldiv: '*:',
};

/** Which settings mean something for the current selection; everything else is hidden and reset. */
export function arithmeticControls({ operation, range, table, remainder }: ArithmeticSettings): {
    range: boolean; carry: boolean; table: boolean; remainder: boolean; format: boolean;
} {
    const additive = operation === '+' || operation === '-' || operation === '+-';
    return {
        range: additive || table === 'all',
        carry: additive && range > 10,
        table: !additive,
        remainder: operation === ':',
        // "17 ÷ __ = 5 R 2" is a different exercise, so the two options exclude each other.
        format: !(operation === ':' && remainder),
    };
}

/** Reset settings that do not apply, so a stale option can never silently shape a sheet. */
export function normalizeArithmetic(settings: ArithmeticSettings): ArithmeticSettings {
    const table = arithmeticControls(settings).table ? settings.table : 'all';
    const remainder = settings.operation === ':' && settings.remainder;
    const next = { ...settings, table, remainder };
    const shown = arithmeticControls(next);
    return { ...next, carry: shown.carry ? next.carry : 'any', format: shown.format ? next.format : 'standard' };
}

/** `?op=add|sub|mul|div|addsub|muldiv&range=&carry=no|yes&table=1-5|2..10&rem=1&format=missing` */
export function parseArithmeticParams(params: URLSearchParams): ArithmeticSettings {
    const op = params.get('op') ?? '';
    const range = Number(params.get('range'));
    const carry = params.get('carry');
    return normalizeArithmetic({
        operation: Object.hasOwn(OPERATION_PARAMS, op) ? OPERATION_PARAMS[op] : DEFAULT_ARITHMETIC.operation,
        range: (ARITHMETIC_RANGES as readonly number[]).includes(range) ? range : DEFAULT_ARITHMETIC.range,
        carry: carry === 'no' || carry === 'yes' ? carry : 'any',
        table: TIMES_TABLES.find(table => String(table) === params.get('table')) ?? 'all',
        remainder: params.get('rem') === '1',
        format: params.get('format') === 'missing' ? 'missing' : 'standard',
    });
}

/** Inverse of `parseArithmeticParams`; `null` removes a parameter from the URL. */
export function arithmeticToParams(settings: ArithmeticSettings): Record<string, string | null> {
    const { operation, range, carry, table, remainder, format } = settings;
    return {
        op: Object.keys(OPERATION_PARAMS).find(key => OPERATION_PARAMS[key] === operation) ?? 'add',
        range: arithmeticControls(settings).range ? String(range) : null,
        carry: carry === 'any' ? null : carry,
        table: table === 'all' ? null : String(table),
        rem: remainder ? '1' : null,
        format: format === 'standard' ? null : format,
    };
}

export interface MathProblem {
    num1: number;
    num2: number;
    operator: MathOperation;
    id: string; // unique id for React keys
}

export class MathEngine {
    /**
     * Generates a random integer between min and max (inclusive)
     */
    static getRandomInt(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Generates a single math problem based on configuration
     */
    private static generateSingleProblem(
        operation: MathOperation,
        range: number
    ): { num1: number; num2: number } {
        const floor = this.difficultyFloor(range);
        switch (operation) {
            case '+': {
                const larger = this.getRandomInt(floor, range - 1);
                const smaller = this.getRandomInt(1, Math.min(larger, range - larger));
                return Math.random() < 0.5 ? { num1: larger, num2: smaller } : { num1: smaller, num2: larger };
            }
            case '-': {
                const num1 = this.getRandomInt(Math.max(2, floor), range);
                return { num1, num2: this.getRandomInt(1, num1 - 1) };
            }
            default: {
                const { factor, other } = this.generateFactors(range, floor);
                return operation === '*'
                    ? { num1: factor, num2: other }
                    : { num1: factor * other, num2: factor };
            }
        }
    }

    /** Anchor the selected level to a place value, with 10–20 as its own early level. */
    static difficultyFloor(range: number): number {
        return range <= 10 ? 1 : 10 ** Math.floor(Math.log10(range - 1));
    }

    /** Inverse operations share a bounded fact family; up to 100 uses the times tables. */
    private static generateFactors(range: number, floor: number): { factor: number; other: number } {
        // Tiny legacy game ranges cannot contain a non-identity multiplication fact.
        if (range < 4) return { factor: 1, other: range };
        const cap = range <= 100 ? 10 : Math.ceil(range / 10);
        const feasible = [];
        for (let candidate = 2; candidate <= Math.floor(Math.sqrt(range)); candidate++) {
            if (Math.max(2, Math.ceil(floor / candidate)) <= Math.min(cap, Math.floor(range / candidate))) feasible.push(candidate);
        }
        const factor = feasible[this.getRandomInt(0, feasible.length - 1)];
        const other = this.getRandomInt(Math.max(2, Math.ceil(floor / factor)), Math.min(cap, Math.floor(range / factor)));
        return Math.random() < 0.5 ? { factor, other } : { factor: other, other: factor };
    }

    /**
     * Generates a set of math problems based on configuration (no duplicates)
     */
    static generateProblems(
        count: number,
        operation: MathOperation,
        range: number
    ): MathProblem[] {
        if (!Number.isInteger(range) || range < 2 || range > 1000000 ||
            !Number.isInteger(count) || count < 1 || count > 100 ||
            !['+', '-', '*', '/', ':'].includes(operation)) {
            throw new RangeError('Invalid worksheet arithmetic settings');
        }
        const problems: MathProblem[] = [];
        const generated = new Set<string>();
        const maxAttempts = count * 10; // Prevent infinite loops
        let attempts = 0;

        while (problems.length < count && attempts < maxAttempts) {
            attempts++;
            const { num1, num2 } = this.generateSingleProblem(operation, range);
            const key = `${num1}-${operation}-${num2}`;

            if (!generated.has(key)) {
                generated.add(key);
                problems.push({
                    num1,
                    num2,
                    operator: operation === ':' ? ':' : operation, // Use colon for display in IL
                    id: Math.random().toString(36).substr(2, 9),
                });
            }
        }

        return problems;
    }

    /** True when column addition carries, or column subtraction borrows, in any place. */
    static needsRegrouping(num1: number, num2: number, operation: '+' | '-'): boolean {
        for (let a = num1, b = num2; a > 0 || b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10)) {
            if (operation === '+' ? (a % 10) + (b % 10) > 9 : a % 10 < b % 10) return true;
        }
        return false;
    }

    private static shuffle<T>(items: T[]): T[] {
        for (let i = items.length - 1; i > 0; i--) {
            const j = this.getRandomInt(0, i);
            [items[i], items[j]] = [items[j], items[i]];
        }
        return items;
    }

    /** Every exercise of a small space, so a short supply yields a shorter sheet instead of retries. */
    private static enumerateFacts(op: '+' | '-' | '*' | ':', { range, carry, table, remainder }: ArithmeticSettings): [number, number][] {
        const facts: [number, number][] = [];
        const floor = this.difficultyFloor(range);
        const allowed = (a: number, b: number) => carry === 'any' || this.needsRegrouping(a, b, op as '+' | '-') === (carry === 'yes');
        if (op === '+') {
            for (let a = 1; a < range; a++) for (let b = 1; a + b <= range; b++) {
                if (Math.max(a, b) >= floor && allowed(a, b)) facts.push([a, b]);
            }
            return facts;
        }
        if (op === '-') {
            for (let a = Math.max(2, floor); a <= range; a++) for (let b = 1; b < a; b++) if (allowed(a, b)) facts.push([a, b]);
            return facts;
        }
        const inTable = (n: number) => table === '1-5' ? n <= 5 : n === table;
        const start = table === 'all' ? 2 : 1;
        for (let a = start; a <= 10; a++) for (let b = start; b <= 10; b++) {
            if (op === '*') {
                if (table === 'all' ? a * b >= floor && a * b <= range : inTable(a) || inTable(b)) facts.push([a, b]);
            } else if (a > 1) {
                // a is the divisor and b the quotient.
                for (let r = remainder ? 1 : 0; r < (remainder ? a : 1); r++) {
                    const dividend = a * b + r;
                    if (table === 'all' ? dividend >= floor && dividend <= range : inTable(a) || (!remainder && inTable(b))) facts.push([dividend, a]);
                }
            }
        }
        return facts;
    }

    private static drawFacts(count: number, op: '+' | '-' | '*' | ':', settings: ArithmeticSettings): [number, number][] {
        const { range, carry, table, remainder } = settings;
        if (range <= 100 || table !== 'all') return this.shuffle(this.enumerateFacts(op, settings)).slice(0, count);
        const facts = new Map<string, [number, number]>();
        // The rarest case (no carrying within a million) accepts about 3% of draws.
        for (let attempt = 0; attempt < 50000 && facts.size < count; attempt++) {
            const problem = this.generateSingleProblem(op, range);
            let { num1 } = problem;
            const { num2 } = problem;
            if ((op === '+' || op === '-') && carry !== 'any' && this.needsRegrouping(num1, num2, op) !== (carry === 'yes')) continue;
            if (remainder) num1 += this.getRandomInt(1, num2 - 1);
            if (num1 <= range) facts.set(`${num1},${num2}`, [num1, num2]);
        }
        return [...facts.values()];
    }

    /** A worksheet for any combination of settings: unique exercises, whole answers, never more than `count`. */
    static generateWorksheet(count: number, rawSettings: ArithmeticSettings): WorksheetProblem[] {
        const settings = normalizeArithmetic(rawSettings);
        const operations = settings.operation === '+-' ? ['+', '-'] as const : settings.operation === '*:' ? ['*', ':'] as const : [settings.operation];
        const pools = operations.map(op => this.drawFacts(count, op, settings).map(([num1, num2]) => ({ op, num1, num2 })));
        // Alternate between the operations first, so a mixed sheet is balanced even when one runs short.
        const selected = Array.from({ length: count }, (_, i) => pools.flatMap(pool => pool[i] ?? [])).flat().slice(0, count);
        return this.shuffle(selected).map(({ op, num1, num2 }) => ({
            id: `${num1}${op}${num2}`,
            num1,
            num2,
            operator: op,
            answer: op === '+' ? num1 + num2 : op === '-' ? num1 - num2 : op === '*' ? num1 * num2 : Math.floor(num1 / num2),
            remainder: op === ':' ? num1 % num2 : 0,
            missing: settings.format === 'missing' ? (Math.random() < 0.5 ? 'num1' : 'num2') : null,
        }));
    }
}
