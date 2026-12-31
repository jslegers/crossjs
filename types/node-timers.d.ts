export type TimerHandle = ReturnType<typeof globalThis.setTimeout>;
export interface TimerOptions { signal?: AbortSignal; ref?: boolean; }
export interface TimerPromises {
  setTimeout<T = void>(delay?: number, value?: T, options?: TimerOptions): Promise<T>;
  setImmediate<T = void>(value?: T, options?: TimerOptions): Promise<T>;
  setInterval<T = void>(delay?: number, value?: T, options?: TimerOptions): AsyncIterableIterator<T>;
  scheduler: {
    wait(delay?: number, options?: TimerOptions): Promise<void>;
    yield(): Promise<void>;
  };
}
export declare function setTimeout(callback: (...args: any[]) => void, delay?: number, ...args: any[]): TimerHandle;
export declare function clearTimeout(handle?: TimerHandle): void;
export declare function setInterval(callback: (...args: any[]) => void, delay?: number, ...args: any[]): TimerHandle;
export declare function clearInterval(handle?: TimerHandle): void;
export declare function setImmediate(callback: (...args: any[]) => void, ...args: any[]): TimerHandle;
export declare function clearImmediate(handle?: TimerHandle): void;
export declare const promises: TimerPromises;
export declare function delay<T = void>(delay?: number, value?: T, options?: TimerOptions): Promise<T>;
declare const timers: {
  setTimeout: typeof setTimeout; clearTimeout: typeof clearTimeout;
  setInterval: typeof setInterval; clearInterval: typeof clearInterval;
  setImmediate: typeof setImmediate; clearImmediate: typeof clearImmediate;
  promises: TimerPromises; delay: typeof delay;
};
export default timers;
