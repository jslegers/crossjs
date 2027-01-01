/** Unified Web API surface. */
export function installAll(target?: typeof globalThis, options?: Record<string, unknown>): { installed: string[] };
export function featureReport(target?: typeof globalThis, options?: Record<string, unknown>): Record<string, unknown>;
export function ensurePlatform(target?: typeof globalThis, options?: Record<string, unknown>): Promise<Record<string, unknown>>;
export function platformMatrix(): Record<string, unknown>;
export function resolveHttpFetch(target?: typeof globalThis): Promise<Record<string, unknown>>;
export function resolveWebSocket(target?: typeof globalThis): Promise<Record<string, unknown>>;
export function resolveWebGpu(target?: typeof globalThis, options?: Record<string, unknown>): Promise<Record<string, unknown>>;
export function installDawnGpu(target?: typeof globalThis, options?: string[]): Promise<Record<string, unknown>>;
export function installWebGpu(target?: typeof globalThis): Record<string, unknown>;
export function requestWebGpuDevice(adapter: any, descriptor?: Record<string, unknown>): Promise<any>;
export function resolveWasmEngine(target?: typeof globalThis, options?: Record<string, unknown>): Promise<Record<string, unknown>>;
export function createWasiContext(options?: Record<string, unknown>): Record<string, unknown>;
export function runWasiModule(module: WebAssembly.Module | ArrayBuffer | Uint8Array, imports?: WebAssembly.Imports): Promise<Record<string, unknown>>;
export const PUBLIC_API_SYMBOLS: string[];
export const MISSING_FEATURES: string[];
export function createFormData(...args: any[]): any;
export function createBlob(...args: any[]): any;
export function createFile(...args: any[]): any;
export function createFileReader(...args: any[]): any;
export function createURLPatternFull(...args: any[]): any;
export function createBroadcastChannel(...args: any[]): any;
export function createLocks(...args: any[]): any;
export function createXMLHttpRequest(...args: any[]): any;
export function createEventSource(...args: any[]): any;
export function createDocument(...args: any[]): any;
export function parseHTML(...args: any[]): any;
export function createMessageChannel(...args: any[]): any;
export function installMinimalStreams(...args: any[]): any;
export function installDomMin(...args: any[]): any;
export function loadVendoredUndici(...args: any[]): Promise<any>;
export function webGpuSupport(...args: any[]): any;
export function wasmtimeSupport(...args: any[]): any;
export interface WebCryptoSupport {
  crypto: boolean;
  random: boolean;
  subtle: boolean;
  getRandomValues: boolean;
  randomUUID: boolean;
  digest: boolean;
  encrypt: boolean;
  decrypt: boolean;
  sign: boolean;
  verify: boolean;
  pureJsSubtle: false;
}
export interface WebCryptoFacade {
  readonly isSupported: boolean;
  readonly support: WebCryptoSupport;
  readonly provider: Crypto | null;
  readonly subtle: SubtleCrypto | null;
  getRandomValues<T extends ArrayBufferView>(array: T): T;
  randomUUID(): string;
  ensure(): Promise<{ source: 'native' | 'injected' | 'node:crypto.webcrypto'; crypto: Crypto }>;
}
export function webCryptoSupport(target?: typeof globalThis, provider?: Crypto): WebCryptoSupport;
export function getCrypto(target?: typeof globalThis, provider?: Crypto): Crypto;
export function createWebCryptoAdapter(target?: typeof globalThis, provider?: Crypto): WebCryptoFacade;
export function ensureWebCrypto(target?: typeof globalThis, provider?: Crypto): Promise<{ source: 'native' | 'injected'; crypto: Crypto }>;
export function tryLoadDawn(...args: any[]): Promise<any>;
export function createNodeWorker(...args: any[]): Promise<any>;
/** Storage-compatible adapter with an explicit asynchronous persistence barrier. */
export interface PersistableStorage extends Storage {
  /** Waits for writes queued before the call; rejects if any captured write failed. */
  flush(): Promise<void>;
}
/** Create an in-memory adapter; flush() resolves immediately. */
export function createMemoryStoragePersist(): PersistableStorage;
/** Create a Node file-backed adapter; mutations are persisted in order. */
export function createFileStorage(filePath: string): Promise<PersistableStorage>;
export function createIndexedDB(options?: { target?: typeof globalThis; directory?: string; backend?: 'auto' | 'native' | 'node'; destructible?: any; importer?: (specifier: string) => Promise<any> }): Promise<{ indexedDB: any; close(): Promise<void> }>;
export function createCustomElementRegistry(...args: any[]): any;
export function attachShadow(...args: any[]): any;
export function btoaPolyfill(...args: any[]): string;
export function atobPolyfill(...args: any[]): string;
export function createPerformance(...args: any[]): any;
export function installAnimationFrame(...args: any[]): any;
export function createDOMParser(...args: any[]): any;
export function installDOMParser(...args: any[]): any;
export const PUBLIC_API_SYMBOLS: string[];
export const MISSING_FEATURES: string[];

export * from './web-array';
export * from './webgl';

/** WebRTC constructors supplied by the host or bundled Node data-channel backend. */
export function getWebRTC(target?: typeof globalThis): Record<string, any> | null;
export function webRTCAvailable(target?: typeof globalThis): boolean;
export function resolveWebRTC(target?: typeof globalThis, options?: { importer?: (specifier: string) => Promise<any> }): Promise<Record<string, any> | null>;
export function installWebRTC(target?: typeof globalThis, options?: { importer?: (specifier: string) => Promise<any> }): Promise<Record<string, any> | null>;
export function createPeerConnection(configuration?: Record<string, unknown>, options?: { target?: typeof globalThis; importer?: (specifier: string) => Promise<any> }): Promise<any>;

/** WHATWG Event and EventTarget support. */
export * from './web-events';

/** Optional, opt-in reactive DOM support from the internalized RealDOM package. */
export interface RealDOMSupport {
  available: boolean;
  document: boolean;
  querySelector: boolean;
  mutationObserver: boolean;
  requestAnimationFrame: boolean;
  version: '2.1.40';
}
export interface RealDOMInstallResult {
  installed: string[];
  reused: boolean;
  realdom: {
    ready(...args: any[]): any;
    meta(...args: any[]): any;
    realtime(context: any, namespace?: 'dom' | 'attr'): any;
    querySelector(selector: string, options?: Record<string, unknown>): any;
    querySelectorAll(selector: string, options?: Record<string, unknown>): any;
    schedule(type: 'read' | 'write' | 'cycle', ...args: any[]): any;
    synthesizeWhile(callback: () => any): Promise<any>;
    destroy(): boolean;
  };
  support: RealDOMSupport;
  destroy(): boolean;
}
export function realDOMSupport(target?: typeof globalThis): RealDOMSupport;
export function loadRealDOM(options?: { importer?: (specifier: string) => Promise<any> }): Promise<any>;
export function installRealDOM(target?: typeof globalThis, options?: {
  polyfills?: boolean;
  polyfillQuerySelectors?: boolean;
  importer?: (specifier: string) => Promise<any>;
}): Promise<RealDOMInstallResult>;
export function getRealDOM(target?: typeof globalThis): RealDOMInstallResult['realdom'] | null;
export function destroyRealDOM(target?: typeof globalThis): boolean;
