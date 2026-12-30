import { Destructible } from './util-destructible';
export { Destructible };
export declare const destructible: typeof Destructible;

export declare class List<T = unknown> implements Iterable<T> {
  constructor();
  readonly empty: boolean;
  peek(): T | undefined;
  slice(): T[];
  push(value: T): unknown;
  shift(): T | undefined;
  static unlink<T>(node: unknown): T;
  [Symbol.iterator](): IterableIterator<T>;
}

export interface Keyify {
  stringify(value: unknown): string;
  parse(value: string): unknown;
}
export interface Extant {
  coalesce<T>(...values: Array<T | null | undefined>): T | null;
}
export interface SprintfJS {
  sprintf(format: string, ...values: unknown[]): string;
  vsprintf(format: string, values: unknown[]): string;
}
export type LegacyBigeasyModule = any;

export declare const amalgamate: LegacyBigeasyModule;
export declare const ascension: LegacyBigeasyModule;
export declare const avenue: LegacyBigeasyModule;
export declare const bTree: LegacyBigeasyModule;
export declare const constrain: LegacyBigeasyModule;
export declare const designate: LegacyBigeasyModule;
export declare const dilute: LegacyBigeasyModule;
export declare const eject: LegacyBigeasyModule;
export declare const extant: Extant;
export declare const fracture: LegacyBigeasyModule;
export declare const hashFnv: (seed: number, block: ArrayLike<number>, start: number, end: number) => number;
export declare const homogenize: LegacyBigeasyModule;
export declare const interrupt: LegacyBigeasyModule;
export declare const journalist: LegacyBigeasyModule;
export declare const keyify: Keyify;
export declare const magazine: LegacyBigeasyModule;
export declare const memento: LegacyBigeasyModule;
export declare const mvcc: LegacyBigeasyModule;
export declare const operation: LegacyBigeasyModule;
export declare const perhaps: LegacyBigeasyModule;
export declare const reciprocate: LegacyBigeasyModule;
export declare const rescue: LegacyBigeasyModule;
export declare const riffle: LegacyBigeasyModule;
export declare const satiate: LegacyBigeasyModule;
export declare const semblance: LegacyBigeasyModule;
export declare const sequester: LegacyBigeasyModule;
export declare const skip: LegacyBigeasyModule;
export declare const splice: LegacyBigeasyModule;
export declare const transcript: LegacyBigeasyModule;
export declare const turnstile: LegacyBigeasyModule;
export declare const twiddle: LegacyBigeasyModule;
export declare const verbatim: LegacyBigeasyModule;
export declare const vivifyer: LegacyBigeasyModule;
export declare const whittle: LegacyBigeasyModule;
export declare const writeahead: LegacyBigeasyModule;

export declare const nop: () => void;
export declare const sprintfJs: SprintfJS;
export declare const stacktraceParser: LegacyBigeasyModule;
export declare const location: (stack: string) => [string | null, number | null];
export declare const identifier: Record<string, unknown>;

declare const bigeasy: {
  amalgamate: typeof amalgamate; ascension: typeof ascension; avenue: typeof avenue;
  bTree: typeof bTree; constrain: typeof constrain; designate: typeof designate;
  dilute: typeof dilute; eject: typeof eject; extant: typeof extant;
  fracture: typeof fracture; hashFnv: typeof hashFnv; homogenize: typeof homogenize;
  interrupt: typeof interrupt; journalist: typeof journalist; keyify: typeof keyify;
  magazine: typeof magazine; memento: typeof memento; mvcc: typeof mvcc;
  operation: typeof operation; perhaps: typeof perhaps; reciprocate: typeof reciprocate;
  rescue: typeof rescue; riffle: typeof riffle; satiate: typeof satiate;
  semblance: typeof semblance; sequester: typeof sequester; skip: typeof skip;
  splice: typeof splice; transcript: typeof transcript; turnstile: typeof turnstile;
  twiddle: typeof twiddle; verbatim: typeof verbatim; vivifyer: typeof vivifyer;
  whittle: typeof whittle; writeahead: typeof writeahead;
  Destructible: typeof Destructible; destructible: typeof Destructible;
  List: typeof List; nop: typeof nop; sprintfJs: typeof sprintfJs;
  stacktraceParser: typeof stacktraceParser; location: typeof location;
  identifier: typeof identifier;
};
export default bigeasy;
