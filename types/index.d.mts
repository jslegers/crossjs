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
export declare const URL: typeof import('./url.js').URL;
export declare const URLSearchParams: typeof import('./url.js').URLSearchParams;
export declare const ReadableStream: typeof import('./web.js').ReadableStream;
export declare const WritableStream: typeof import('./web.js').WritableStream;
export declare const TransformStream: typeof import('./web.js').TransformStream;
export declare const fetch: typeof import('./web.js').fetch;
export declare const Headers: typeof import('./web.js').Headers;
export declare const Request: typeof import('./web.js').Request;
export declare const Response: typeof import('./web.js').Response;
export declare const Blob: typeof import('./web.js').Blob;
export declare const File: typeof import('./web.js').File;
export declare const FormData: typeof import('./web.js').FormData;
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
