/** Structured asynchronous lifecycle and cancellation coordinator. */
export interface DestructibleOptions {
  timeout?: number;
  tracer?: { push(record: Record<string, unknown>): unknown };
}
export declare class Destructible {
  static Error: any;
  constructor(tracer: ((record: Record<string, unknown>) => unknown) | number | string, timeout?: number, options?: DestructibleOptions, id?: string);
  readonly promise: Promise<unknown>;
  readonly countdown: number;
  readonly errored: boolean;
  readonly id: string;
  readonly path: unknown[];
  destroyed: boolean;
  destruct(callback: (...args: any[]) => unknown): any;
  panic(callback: (...args: any[]) => unknown): any;
  clear(handle: any): void;
  operational(additional?: boolean): void;
  destroy(): this;
  drain(): Promise<void> | null;
  increment(): void;
  decrement(): this;
  progress(): void;
  durable(...args: any[]): any;
  ephemeral(...args: any[]): any;
  isDestroyedIfDestroyedIsDubious(other: Destructible): boolean;
}
export default Destructible;
