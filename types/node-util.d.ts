export interface InspectOptions {
  showHidden?: boolean; depth?: number | null; colors?: boolean; customInspect?: boolean; showProxy?: boolean;
  maxArrayLength?: number | null; maxStringLength?: number | null; breakLength?: number;
  compact?: boolean | number; sorted?: boolean | ((a: string | symbol, b: string | symbol) => number);
  getters?: boolean | 'get' | 'set'; numericSeparator?: boolean;
}
export interface InspectFunction {
  (value: unknown, options?: InspectOptions | number): string;
  readonly custom: symbol; defaultOptions: InspectOptions; colors: Record<string, unknown>; styles: Record<string, string>;
}
export declare const inspect: InspectFunction;
export declare function format(...args: unknown[]): string;
export declare function formatWithOptions(options: InspectOptions | undefined, ...args: unknown[]): string;
export declare function inherits(constructor: Function, superConstructor: Function): void;
export declare function isArray(value: unknown): boolean;
export declare function isBuffer(value: unknown): boolean;
export declare function isDeepStrictEqual(a: unknown, b: unknown): boolean;
export declare function deprecate<T extends (...args: any[]) => any>(fn: T, message: string): T;
export declare function debuglog(section: string): (...args: unknown[]) => void;
export interface UtilTypes {
  isDate(value: unknown): boolean; isRegExp(value: unknown): boolean; isPromise(value: unknown): boolean;
  isNativeError(value: unknown): boolean; isArgumentsObject(value: unknown): boolean;
  isArrayBuffer(value: unknown): boolean; isAnyArrayBuffer(value: unknown): boolean; isDataView(value: unknown): boolean;
  isTypedArray(value: unknown): boolean; isMap(value: unknown): boolean; isSet(value: unknown): boolean;
  isWeakMap(value: unknown): boolean; isWeakSet(value: unknown): boolean; isBoxedPrimitive(value: unknown): boolean;
}
export declare const types: UtilTypes;
export interface PromisifyFunction {
  <T extends (...args: any[]) => any>(fn: T): (...args: any[]) => Promise<any>;
  readonly custom: symbol;
}
export interface CallbackifyFunction {
  <T extends (...args: any[]) => Promise<any>>(fn: T): (...args: [...Parameters<T>, (error: Error | null, value?: Awaited<ReturnType<T>>) => void]) => void;
  readonly custom: symbol;
}
export declare const promisify: PromisifyFunction;
export declare const callbackify: CallbackifyFunction;
export declare const parseArgs: (config?: Record<string, unknown>) => { values: Record<string, unknown>; positionals: string[]; tokens?: unknown[] };
export declare const MIMEType: any;
export declare const MIMEParams: any;
export declare function isBoolean(value: unknown): boolean;
export declare function isDate(value: unknown): boolean;
export declare function isError(value: unknown): boolean;
export declare function isFunction(value: unknown): boolean;
export declare function isNull(value: unknown): boolean;
export declare function isNullOrUndefined(value: unknown): boolean;
export declare function isNumber(value: unknown): boolean;
export declare function isObject(value: unknown): boolean;
export declare function isPrimitive(value: unknown): boolean;
export declare function isRegExp(value: unknown): boolean;
export declare function isString(value: unknown): boolean;
export declare function isUndefined(value: unknown): boolean;
export declare function stripVTControlCharacters(value: string): string;
declare const util: { inspect: typeof inspect; format: typeof format; formatWithOptions: typeof formatWithOptions; inherits: typeof inherits; isArray: typeof isArray; isBuffer: typeof isBuffer; isDeepStrictEqual: typeof isDeepStrictEqual; deprecate: typeof deprecate; debuglog: typeof debuglog; types: typeof types; promisify: typeof promisify; callbackify: typeof callbackify; parseArgs: typeof parseArgs; MIMEType: typeof MIMEType; MIMEParams: typeof MIMEParams; };
export default util;
