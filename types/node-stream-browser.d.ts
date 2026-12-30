export interface StreamOptions { highWaterMark?: number; autoDestroy?: boolean; }
export class Stream {
  destroyed: boolean; closed: boolean;
  on(event: string, listener: (...args: any[]) => void): this;
  once(event: string, listener: (...args: any[]) => void): this;
  emit(event: string, ...args: any[]): boolean;
  destroy(error?: Error): this;
}
export class Readable extends Stream implements AsyncIterable<any> {
  constructor(options?: StreamOptions);
  readable: boolean;
  push(chunk: any): boolean;
  read(): any;
  pause(): this; resume(): this;
  pipe<T>(destination: T, options?: { end?: boolean }): T;
  static from(source: Iterable<any> | AsyncIterable<any>, options?: StreamOptions): Readable;
  [Symbol.asyncIterator](): AsyncIterator<any>;
}
export class Writable extends Stream {
  constructor(options?: StreamOptions);
  writable: boolean;
  write(chunk: any, encoding?: string, callback?: (error?: Error | null) => void): boolean;
  end(chunk?: any, encoding?: string, callback?: () => void): this;
}
export class Duplex extends Readable {
  constructor(options?: StreamOptions & { allowHalfOpen?: boolean });
  write(chunk: any, encoding?: string, callback?: (error?: Error | null) => void): boolean;
  end(chunk?: any, encoding?: string, callback?: () => void): this;
}
export class Transform extends Duplex {
  constructor(options?: StreamOptions & { transform?: (chunk: any, encoding: string, callback: (error?: Error | null, output?: any) => void) => void; flush?: (callback: (error?: Error | null, output?: any) => void) => void });
}
export class PassThrough extends Transform { constructor(options?: StreamOptions); }
export function finished(stream: Stream, options?: any): Promise<void>;
export function pipeline(...streams: any[]): Promise<any>;
export const promises: { pipeline: (...streams: any[]) => Promise<any> };
declare const stream: { Stream: typeof Stream; Readable: typeof Readable; Writable: typeof Writable; Duplex: typeof Duplex; Transform: typeof Transform; PassThrough: typeof PassThrough; finished: typeof finished; pipeline: typeof pipeline; promises: typeof promises };
export default stream;
