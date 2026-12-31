import type { VirtualFS } from './runtime';
export type FsCallback<T = void> = (error: Error | null, value?: T) => void;
export interface FsReadOptions { encoding?: string | null; flag?: string; }
export interface FsWriteOptions { encoding?: string; mode?: number; flag?: string; }
export interface FsStreamOptions { flags?: string; encoding?: string; fd?: number; mode?: number; autoClose?: boolean; start?: number; end?: number; highWaterMark?: number; }
export interface FsReadable extends AsyncIterable<Uint8Array> {
  readonly path: string; bytesRead: number; readonly destroyed: boolean; readonly closed: boolean;
  on(event: string, listener: (...args: any[]) => void): this;
  once(event: string, listener: (...args: any[]) => void): this;
  pause(): this; resume(): this; destroy(error?: Error): this;
}
export interface FsWritable {
  readonly path: string; bytesWritten: number; readonly destroyed: boolean; readonly closed: boolean;
  write(chunk: string | Uint8Array | ArrayBuffer, encoding?: string, callback?: (error?: Error | null) => void): boolean;
  end(chunk?: string | Uint8Array | ArrayBuffer, encoding?: string, callback?: () => void): this;
  destroy(error?: Error): this;
  on(event: string, listener: (...args: any[]) => void): this;
  once(event: string, listener: (...args: any[]) => void): this;
}
export interface FsPromises {
  access(path: string, mode?: number): Promise<void>;
  appendFile(path: string, data: string | Uint8Array, options?: FsWriteOptions | string): Promise<void>;
  chmod(path: string, mode: number): Promise<void>; chown(path: string, uid: number, gid: number): Promise<void>;
  copyFile(source: string, destination: string, mode?: number): Promise<void>;
  lstat(path: string): Promise<any>; mkdir(path: string, options?: { recursive?: boolean; mode?: number }): Promise<string | undefined>;
  mkdtemp(prefix: string): Promise<string>; open(path: string, flags?: string, mode?: number): Promise<number>;
  opendir(path: string): Promise<any>; readFile(path: string, options?: FsReadOptions | string): Promise<Uint8Array | string>;
  readdir(path: string, options?: any): Promise<any>; readlink(path: string): Promise<string>; realpath(path: string): Promise<string>;
  rename(oldPath: string, newPath: string): Promise<void>; rm(path: string, options?: { force?: boolean; recursive?: boolean }): Promise<void>;
  rmdir(path: string, options?: { recursive?: boolean }): Promise<void>; stat(path: string): Promise<any>; statfs(path: string): Promise<any>;
  symlink(target: string, path: string, type?: string): Promise<void>; truncate(path: string, length?: number): Promise<void>;
  unlink(path: string): Promise<void>; utimes(path: string, atime: number | Date, mtime: number | Date): Promise<void>;
  writeFile(path: string, data: string | Uint8Array, options?: FsWriteOptions | string): Promise<void>;
}
export interface FsAdapter {
  readonly constants: Readonly<Record<string, number>>; readonly promises: FsPromises;
  accessSync(path: string, mode?: number): void;
  appendFileSync(path: string, data: string | Uint8Array, options?: FsWriteOptions | string): void;
  closeSync(fd: number): void; copyFileSync(source: string, destination: string, mode?: number): void;
  existsSync(path: string): boolean; mkdirSync(path: string, options?: { recursive?: boolean; mode?: number }): string | undefined;
  openSync(path: string, flags?: string, mode?: number): number;
  readFileSync(path: string, options?: FsReadOptions | string): Uint8Array | string;
  readSync(fd: number, buffer: Uint8Array, offset?: number, length?: number, position?: number | null): number;
  readdirSync(path: string, options?: any): any; renameSync(oldPath: string, newPath: string): void;
  statSync(path: string): any; unlinkSync(path: string): void;
  writeFileSync(path: string, data: string | Uint8Array, options?: FsWriteOptions | string): void;
  readFile(path: string, callback: FsCallback<Uint8Array>): void;
  readFile(path: string, options: FsReadOptions | string, callback: FsCallback<Uint8Array | string>): void;
  readFile(path: string, options?: FsReadOptions | string): Promise<Uint8Array | string>;
  writeFile(path: string, data: string | Uint8Array, callback: FsCallback): void;
  writeFile(path: string, data: string | Uint8Array, options: FsWriteOptions | string, callback: FsCallback): void;
  writeFile(path: string, data: string | Uint8Array, options?: FsWriteOptions | string): Promise<void>;
  appendFile(path: string, data: string | Uint8Array, callback: FsCallback): void;
  appendFile(path: string, data: string | Uint8Array, options: FsWriteOptions | string, callback: FsCallback): void;
  appendFile(path: string, data: string | Uint8Array, options?: FsWriteOptions | string): Promise<void>;
  createReadStream(path: string, options?: FsStreamOptions): FsReadable;
  createWriteStream(path: string, options?: FsStreamOptions): FsWritable;
  watch(path: string, options: any, listener: (event: string, filename: string) => void): { close(): void };
  watchFile(path: string, listener: (...args: any[]) => void): never; unwatchFile(path: string): void;
}
export function createFsAdapter(vfs: VirtualFS): FsAdapter;
declare const fs: { createFsAdapter: typeof createFsAdapter };
export default fs;
