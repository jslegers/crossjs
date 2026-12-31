export class AssertionError extends Error { code: 'ERR_ASSERTION'; }
export function ok(value: unknown, message?: string): asserts value;
export const equal: (actual: unknown, expected: unknown, message?: string) => void;
export const notEqual: typeof equal;
export const strictEqual: typeof equal;
export const notStrictEqual: typeof equal;
export const deepStrictEqual: typeof equal;
export const notDeepStrictEqual: typeof equal;
export function throws(fn: () => unknown, expected?: RegExp | (new (...args: any[]) => Error), message?: string): Error;
export function rejects(value: Promise<unknown> | (() => Promise<unknown>), expected?: RegExp | (new (...args: any[]) => Error), message?: string): Promise<Error>;
export function doesNotThrow(fn: () => unknown, message?: string): unknown;
export function doesNotReject(value: Promise<unknown>, message?: string): Promise<unknown>;
declare const assert: typeof ok & {ok: typeof ok; equal: typeof equal; notEqual: typeof notEqual; strictEqual: typeof strictEqual; notStrictEqual: typeof notStrictEqual; deepStrictEqual: typeof deepStrictEqual; notDeepStrictEqual: typeof notDeepStrictEqual; throws: typeof throws; rejects: typeof rejects; AssertionError: typeof AssertionError};
export default assert;
