import { Buffer as BufferValue } from './node-buffer.js';
import { EventEmitter as EventEmitterValue } from './node-events.js';
import {
  Stream as StreamValue,
  Readable as ReadableValue,
  Writable as WritableValue,
  Duplex as DuplexValue,
  Transform as TransformValue,
  PassThrough as PassThroughValue
} from './node-stream-browser.js';

declare namespace CrossJS {
  interface InstallOptions {
    global?: object;
    features?: string[];
    groups?: string | string[];
  }
  interface InstallResult {
    global: object;
    installed: string[];
  }
  interface RootCapabilities {
    version: string;
    environment: 'node' | 'browser' | 'unknown';
    features: Record<string, boolean>;
    native: Record<string, boolean>;
  }

  const version: string;
  function loadWeb(): Promise<typeof import('./web.js')>;
  function installWeb(target?: object, options?: Record<string, unknown>): Promise<ReturnType<typeof import('./web.js').installAll>>;
  function ensureWeb(target?: object, options?: Record<string, unknown>): ReturnType<typeof import('./web.js').ensurePlatform>;
  function install(options?: InstallOptions): InstallResult;
  function installAsync(options?: InstallOptions): Promise<InstallResult>;
  function installGroup(group: string, options?: Omit<InstallOptions, 'groups'>): InstallResult;
  function uninstall(options?: InstallOptions): void;
  function detect(target?: object): Record<string, boolean>;
  function capabilities(target?: object): RootCapabilities;
  const featureGroups: Record<string, string[]>;
  const featureInstallers: Record<string, unknown>;
  const polyfills: Record<string, unknown>;
  const coreJS: {
    version: string;
    detect(target?: object): boolean;
    install(target?: object): Promise<unknown>;
  };

  const Buffer: typeof BufferValue;
  const EventEmitter: typeof EventEmitterValue;
  const Stream: typeof StreamValue;
  const Readable: typeof ReadableValue;
  const Writable: typeof WritableValue;
  const Duplex: typeof DuplexValue;
  const Transform: typeof TransformValue;
  const PassThrough: typeof PassThroughValue;
  const TextEncoder: typeof globalThis.TextEncoder;
  const TextDecoder: typeof globalThis.TextDecoder;
  const AbortController: typeof globalThis.AbortController;
  const AbortSignal: typeof globalThis.AbortSignal;
  class URLSearchParams implements Iterable<[string, string]> {
    constructor(init?: string | Record<string, string> | Iterable<[string, string]> | URLSearchParams);
    append(name: string, value: string): void;
    delete(name: string, value?: string): void;
    get(name: string): string | null;
    getAll(name: string): string[];
    has(name: string, value?: string): boolean;
    set(name: string, value: string): void;
    sort(): void;
    toString(): string;
    entries(): IterableIterator<[string, string]>;
    keys(): IterableIterator<string>;
    values(): IterableIterator<string>;
    forEach(callback: (value: string, name: string, params: URLSearchParams) => void, thisArg?: unknown): void;
  }
  class URL {
    constructor(input: string, base?: string | URL);
    href: string; protocol: string; username: string; password: string;
    host: string; hostname: string; port: string; pathname: string;
    search: string; hash: string; readonly searchParams: URLSearchParams;
    toString(): string; toJSON(): string;
  }
  class ReadableStream<R = any> {
    constructor(source?: any, strategy?: any);
    readonly locked: boolean;
    getReader(options?: { mode?: 'byob' }): any;
    cancel(reason?: any): Promise<void>;
    pipeTo(destination: WritableStream, options?: any): Promise<void>;
    pipeThrough<T>(transform: TransformStream<R, T>): ReadableStream<T>;
    tee(): [ReadableStream<R>, ReadableStream<R>];
  }
  class WritableStream<W = any> {
    constructor(sink?: any, strategy?: any);
    readonly locked: boolean;
    getWriter(): any;
  }
  class TransformStream<I = any, O = any> {
    constructor(transformer?: any, writableStrategy?: any, readableStrategy?: any);
    readonly readable: ReadableStream<O>;
    readonly writable: WritableStream<I>;
  }
  class Headers implements Iterable<[string, string]> {
    constructor(init?: any);
    append(name: string, value: string): void; set(name: string, value: string): void;
    get(name: string): string | null; has(name: string): boolean; delete(name: string): void;
    forEach(callback: (value: string, name: string, headers: Headers) => void, thisArg?: unknown): void;
  }
  class Request {
    constructor(input: string | Request, init?: any);
    url: string; method: string; headers: Headers; signal: AbortSignal;
    mode: string; referrer: string; referrerPolicy: string; integrity: string;
    keepalive: boolean; body: any; bodyUsed: boolean;
    text(): Promise<string>; json(): Promise<any>; arrayBuffer(): Promise<ArrayBuffer>; clone(): Request;
  }
  class Response {
    constructor(body?: any, init?: any);
    status: number; statusText: string; headers: Headers; ok: boolean;
    url: string; body: any; bodyUsed: boolean;
    text(): Promise<string>; json(): Promise<any>; arrayBuffer(): Promise<ArrayBuffer>; clone(): Response;
    static error(): Response; static redirect(url: string, status?: number): Response;
  }
  class Blob {
    constructor(parts?: Iterable<any>, options?: { type?: string });
    readonly size: number; readonly type: string;
    arrayBuffer(): Promise<ArrayBuffer>; text(): Promise<string>;
    stream(): ReadableStream<Uint8Array>; slice(start?: number, end?: number, type?: string): Blob;
  }
  class File extends Blob {
    constructor(parts: Iterable<any>, name: string, options?: { type?: string; lastModified?: number });
    readonly name: string; readonly lastModified: number;
  }
  class FormData implements Iterable<[string, string | File]> {
    constructor(form?: any);
    append(name: string, value: string | Blob, filename?: string): void;
    delete(name: string): void; get(name: string): string | File | null;
    getAll(name: string): Array<string | File>; has(name: string): boolean;
    set(name: string, value: string | Blob, filename?: string): void;
    entries(): IterableIterator<[string, string | File]>;
    encodeMultipart(boundary?: string): Promise<Blob>;
    streamMultipart(boundary?: string): ReadableStream<Uint8Array>;
    static parseMultipart(input: BufferSource | string, contentType: string): FormData;
  }
  function fetch(input: string | Request, init?: any): Promise<Response>;
}

export = CrossJS;
