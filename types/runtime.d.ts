export class VirtualFS {
  constructor(options?: {cwd?: string; maxFileSize?: number}); cwd: string;
  mkdirSync(path: string, options?: {recursive?: boolean}): void;
  writeFileSync(path: string, data: string | ArrayBuffer | ArrayBufferView): void;
  readFileSync(path: string, encoding?: string): Uint8Array | string;
  existsSync(path: string): boolean; readdirSync(path: string, options?: {withFileTypes?: boolean}): string[] | Array<{name: string; isFile(): boolean; isDirectory(): boolean}>;
  statSync(path: string): {size: number; isFile(): boolean; isDirectory(): boolean};
  unlinkSync(path: string): void; rmdirSync(path: string, options?: {recursive?: boolean}): void;
  appendFileSync(path: string, data: string | ArrayBuffer | ArrayBufferView): void; copyFileSync(source: string, destination: string, flags?: number): void;
  truncateSync(path: string, length?: number): void; rmSync(path: string, options?: {recursive?: boolean; force?: boolean}): void;
  accessSync(path: string, mode?: number): void; realpathSync(path: string): string; mkdtempSync(prefix: string): string;
  statfsSync(path: string): {type:number;bsize:number;blocks:number;bfree:number;bavail:number;files:number;ffree:number};
  opendirSync(path: string): {path:string;read():Promise<any>;readSync():any;close():Promise<void>;closeSync():void;[Symbol.asyncIterator]():AsyncIterator<any>};
  utimesSync(path:string, atime:number|string|Date, mtime:number|string|Date):void;
  chownSync(path:string, uid:number, gid:number):void;
  symlinkSync(target: string, path: string): void; readlinkSync(path: string): string; linkSync(existingPath: string, newPath: string): void; chmodSync(path: string, mode: number): void;
  mount(path: string, backend: Pick<VirtualFS, 'readFileSync' | 'writeFileSync'>): () => void; mounts(): string[];
  openSync(path: string, flags?: 'r'|'r+'|'w'|'w+'|'a'|'a+'|'wx'|'wx+'|'ax'|'ax+', mode?: number): number; readSync(fd: number, buffer: Uint8Array, offset?: number, length?: number, position?: number | null): number;
  writeSync(fd: number, data: Uint8Array | string, offset?: number, length?: number, position?: number | null): number; closeSync(fd: number): void;
  fstatSync(fd:number): ReturnType<VirtualFS['statSync']>; ftruncateSync(fd:number,length?:number):void; fchmodSync(fd:number,mode:number):void; fchownSync(fd:number,uid:number,gid:number):void; fdatasyncSync(fd:number):void; fsyncSync(fd:number):void; futimesSync(fd:number,atime:number|string|Date,mtime:number|string|Date):void;
  renameSync(oldPath: string, newPath: string): void;
  watch(path: string, options: {recursive?: boolean}, listener: (event: string, filename: string) => void): {close(): void};
  readFile(path: string, encoding?: string): Promise<Uint8Array | string>; writeFile(path: string, data: string | ArrayBuffer | ArrayBufferView): Promise<void>; stat(path: string): Promise<any>;
  readlink(path:string, callback?:Function):Promise<string>|void; link(existingPath:string,newPath:string,callback?:Function):Promise<void>|void; symlink(target:string,path:string,type?:string,callback?:Function):Promise<void>|void;
  statfs(path:string):Promise<any>; opendir(path:string):Promise<Awaited<ReturnType<VirtualFS['opendirSync']>>>; utimes(path:string,atime:number|string|Date,mtime:number|string|Date):Promise<void>;
  readonly promises: this;
  snapshot(): {version: 3; cwd: string; dirs: string[]; files: Record<string, number[]>; links?:Record<string,string>; modes?:Record<string,number>; hardLinks?:string[][]; times?:Record<string,unknown>; owners?:Record<string,{uid:number;gid:number}>};
  static fromSnapshot(snapshot: any, options?: any): VirtualFS;
}
export function normalizePath(path: string, cwd?: string): string;
export function createWorkerClient(worker: Worker): {request(type: string, payload?: unknown, transfer?: Transferable[]): Promise<unknown>; terminate(): void; readonly pending: number};
export function transfer<T>(value: T, transferables?: Transferable[]): T;
export function createCrypto(provider?: Crypto): {subtle: SubtleCrypto; getRandomValues<T extends ArrayBufferView>(array: T): T; randomUUID(): string};
export function compress(input: BufferSource, format: CompressionFormat, options?: any): Promise<Uint8Array>;
export function decompress(input: BufferSource, format: CompressionFormat, options?: any): Promise<Uint8Array>;
export function createSandbox(options: {url: string; baseURL?: string; timeout?: number}): {iframe: HTMLIFrameElement; ready: Promise<void>; execute(code: string, context?: Record<string, unknown>): Promise<unknown>; close(): void};
export class PackageInstaller { constructor(vfs: VirtualFS, options?: {fetch?: typeof fetch; registry?: string; maxTarballBytes?: number; maxUnpackedBytes?: number; maxTotalUnpackedBytes?: number; maxPackages?: number; allowLifecycleScripts?: boolean; lifecycleRunner?: (context: {packageName: string; version: string; hook: string; script: string; vfs: VirtualFS; options: any}) => Promise<void> | void}); install(name: string, version?: string, options?: any): Promise<{name: string; version: string; path: string; files: number; integrity: string; integrityMetadata: string; resolved: string; dependencies: Record<string,string>; optionalDependencies: Record<string,string>; resolvedDependencies: Record<string,unknown>; bin: any}>; resolveBin(name: string, manifest?: any): string | null; runBin(name: string, runner: Function, args?: string[], options?: any): Promise<any>; runBinInSandbox(name: string, sandbox: ReturnType<typeof createSandbox>, args?: string[], options?: any): Promise<any>; }

export declare class PersistentVirtualFS {
  static open(options?: { name?: string; indexedDB?: IDBFactory; store?: { get(key: string): Promise<unknown>; set(key: string, value: unknown): Promise<unknown>; delete(key: string): Promise<unknown> }; cwd?: string; maxFileSize?: number }): Promise<PersistentVirtualFS>;
  readonly fs: VirtualFS;
  flush(): Promise<void>;
  close(): Promise<void>;
  destroy(): Promise<void>;
  readFileSync(path: string, encoding?: string): Uint8Array | string;
  writeFileSync(path: string, data: string | Uint8Array): void;
  mkdirSync(path: string, options?: { recursive?: boolean }): void;
  unlinkSync(path: string): void;
  renameSync(oldPath: string, newPath: string): void;
}

export type CrossJSFeatureStatus = 'implemented' | 'planned' | 'out-of-scope';
export interface CrossJSFeatureDescriptor { domain: 'es'|'node'|'web'|'runtime'; status: CrossJSFeatureStatus; module?: string; globals?: string[]; }
export class FeatureResolutionError extends Error { feature: string; domain: string; code: string; }
export class NotImplementedError extends FeatureResolutionError {}
export class OutOfScopeError extends FeatureResolutionError {}
export const registry: Readonly<Record<string, CrossJSFeatureDescriptor>>;
export function createFeatureRuntime(options?: { global?: Record<string, unknown> }): {
  readonly registry: typeof registry; readonly global: Record<string, unknown>;
  loadFeature(feature: string): unknown | Promise<unknown>;
  installFeature?(feature: string, options?: { global?: Record<string, unknown> }): unknown;
  installLazyGlobals(features?: string[]): { global: Record<string, unknown>; installed: string[] } | Promise<unknown[]>;
  ensureFeature(feature: string): unknown | Promise<unknown>;
  ensureFeatures(features: string[]): unknown[] | Promise<unknown[]>;
  featureStatus?(feature: string): { feature: string; status: CrossJSFeatureStatus; domain?: string };
};
