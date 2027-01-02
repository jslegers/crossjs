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

export interface InstallOptions {
  global?: object;
  features?: string[];
  groups?: string | string[];
  mode?: 'polyfill' | 'native-first' | 'both' | 'web';
  web?: Record<string, unknown>;
}
export interface InstallResult {
  global: object;
  installed: string[];
  mode: 'polyfill' | 'native-first' | 'both' | 'web';
}
export interface AsyncInstallResult {
  global: object;
  installed: string[];
}
export interface RootCapabilities {
  version: string;
  environment: 'node' | 'browser' | 'unknown';
  features: Record<string, boolean>;
  native: Record<string, boolean>;
  web: Record<string, unknown> | null;
}

export declare const version: string;
export declare const Buffer: typeof BufferValue;
export declare const EventEmitter: typeof EventEmitterValue;
export declare const Stream: typeof StreamValue;
export declare const Readable: typeof ReadableValue;
export declare const Writable: typeof WritableValue;
export declare const Duplex: typeof DuplexValue;
export declare const Transform: typeof TransformValue;
export declare const PassThrough: typeof PassThroughValue;
export declare const TextEncoder: typeof globalThis.TextEncoder;
export declare const TextDecoder: typeof globalThis.TextDecoder;
export declare const AbortController: typeof globalThis.AbortController;
export declare const AbortSignal: typeof globalThis.AbortSignal;
export declare class URLSearchParams implements Iterable<[string, string]> {
  constructor(init?: string | Record<string, string> | Iterable<[string, string]> | URLSearchParams);
  append(name: string, value: string): void; delete(name: string, value?: string): void;
  get(name: string): string | null; getAll(name: string): string[]; has(name: string, value?: string): boolean;
  set(name: string, value: string): void; sort(): void; toString(): string;
  entries(): IterableIterator<[string, string]>; keys(): IterableIterator<string>; values(): IterableIterator<string>;
  forEach(callback: (value: string, name: string, params: URLSearchParams) => void, thisArg?: unknown): void;
}
export declare class URL {
  constructor(input: string, base?: string | URL);
  href: string; protocol: string; username: string; password: string;
  host: string; hostname: string; port: string; pathname: string; search: string; hash: string;
  readonly searchParams: URLSearchParams; toString(): string; toJSON(): string;
}
export declare class ReadableStream<R = any> {
  constructor(source?: any, strategy?: any); readonly locked: boolean;
  getReader(options?: { mode?: 'byob' }): any; cancel(reason?: any): Promise<void>;
  pipeTo(destination: WritableStream, options?: any): Promise<void>;
  pipeThrough<T>(transform: TransformStream<R, T>): ReadableStream<T>;
  tee(): [ReadableStream<R>, ReadableStream<R>];
}
export declare class WritableStream<W = any> {
  constructor(sink?: any, strategy?: any); readonly locked: boolean; getWriter(): any;
}
export declare class TransformStream<I = any, O = any> {
  constructor(transformer?: any, writableStrategy?: any, readableStrategy?: any);
  readonly readable: ReadableStream<O>; readonly writable: WritableStream<I>;
}
export declare class Headers implements Iterable<[string, string]> {
  constructor(init?: any); append(name: string, value: string): void; set(name: string, value: string): void;
  get(name: string): string | null; has(name: string): boolean; delete(name: string): void;
  forEach(callback: (value: string, name: string, headers: Headers) => void, thisArg?: unknown): void;
}
export declare class Request {
  constructor(input: string | Request, init?: any);
  url: string; method: string; headers: Headers; signal: AbortSignal; mode: string;
  referrer: string; referrerPolicy: string; integrity: string; keepalive: boolean;
  body: any; bodyUsed: boolean; text(): Promise<string>; json(): Promise<any>;
  arrayBuffer(): Promise<ArrayBuffer>; clone(): Request;
}
export declare class Response {
  constructor(body?: any, init?: any);
  status: number; statusText: string; headers: Headers; ok: boolean; url: string;
  body: any; bodyUsed: boolean; text(): Promise<string>; json(): Promise<any>;
  arrayBuffer(): Promise<ArrayBuffer>; clone(): Response;
  static error(): Response; static redirect(url: string, status?: number): Response;
}
export declare class Blob {
  constructor(parts?: Iterable<any>, options?: { type?: string });
  readonly size: number; readonly type: string; arrayBuffer(): Promise<ArrayBuffer>;
  text(): Promise<string>; stream(): ReadableStream<Uint8Array>;
  slice(start?: number, end?: number, type?: string): Blob;
}
export declare class File extends Blob {
  constructor(parts: Iterable<any>, name: string, options?: { type?: string; lastModified?: number });
  readonly name: string; readonly lastModified: number;
}
export declare class FormData implements Iterable<[string, string | File]> {
  constructor(form?: any); append(name: string, value: string | Blob, filename?: string): void;
  delete(name: string): void; get(name: string): string | File | null; getAll(name: string): Array<string | File>;
  has(name: string): boolean; set(name: string, value: string | Blob, filename?: string): void;
  entries(): IterableIterator<[string, string | File]>; encodeMultipart(boundary?: string): Promise<Blob>;
  streamMultipart(boundary?: string): ReadableStream<Uint8Array>;
  static parseMultipart(input: BufferSource | string, contentType: string): FormData;
}
export declare function fetch(input: string | Request, init?: any): Promise<Response>;
export declare const coreJS: {
  version: string;
  detect(target?: object): boolean;
  install(target?: object): Promise<unknown>;
};
export declare const polyfills: Record<string, unknown>;
export declare const featureInstallers: Record<string, unknown>;
export declare const featureGroups: Record<string, string[]>;
export declare function detect(target?: object): Record<string, boolean>;
export declare function capabilities(target?: object): RootCapabilities;
export declare function install(options?: InstallOptions): InstallResult;
export declare function installAsync(options?: InstallOptions): Promise<AsyncInstallResult>;
export declare function installGroup(group: string, options?: Omit<InstallOptions, 'groups'>): InstallResult;
export declare function uninstall(): { removed: string[] };

/** Full native-first Web compatibility surface. */
export * as web from './web.js';
export {
  installAll,
  featureReport,
  ensurePlatform,
  platformMatrix,
  resolveHttpFetch,
  resolveWebSocket,
  resolveWebGpu,
  resolveWasmEngine,
  createWasiContext,
  runWasiModule
} from './web.js';

declare const CrossJS: {
  version: typeof version;
  install: typeof install;
  installAsync: typeof installAsync;
  uninstall: typeof uninstall;
  detect: typeof detect;
  capabilities: typeof capabilities;
  polyfills: typeof polyfills;
  featureInstallers: typeof featureInstallers;
  featureGroups: typeof featureGroups;
  installGroup: typeof installGroup;
  coreJS: typeof coreJS;
  web: typeof import('./web.js');
  installAll: typeof installAll;
  featureReport: typeof featureReport;
  ensurePlatform: typeof ensurePlatform;
  platformMatrix: typeof platformMatrix;
  resolveHttpFetch: typeof resolveHttpFetch;
  resolveWebSocket: typeof resolveWebSocket;
  resolveWebGpu: typeof resolveWebGpu;
  resolveWasmEngine: typeof resolveWasmEngine;
  createWasiContext: typeof createWasiContext;
  runWasiModule: typeof runWasiModule;
  Buffer: typeof Buffer;
  EventEmitter: typeof EventEmitter;
  Stream: typeof Stream;
  Readable: typeof Readable;
  Writable: typeof Writable;
  Duplex: typeof Duplex;
  Transform: typeof Transform;
  PassThrough: typeof PassThrough;
  TextEncoder: typeof TextEncoder;
  TextDecoder: typeof TextDecoder;
  AbortController: typeof AbortController;
  AbortSignal: typeof AbortSignal;
  URL: typeof URL;
  URLSearchParams: typeof URLSearchParams;
  ReadableStream: typeof ReadableStream;
  WritableStream: typeof WritableStream;
  TransformStream: typeof TransformStream;
  fetch: typeof fetch;
  Headers: typeof Headers;
  Request: typeof Request;
  Response: typeof Response;
  Blob: typeof Blob;
  File: typeof File;
  FormData: typeof FormData;
};
export default CrossJS;
