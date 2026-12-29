import type {VirtualFS} from './runtime';
export interface FsAdapter { readonly constants: Record<string, number>; readonly promises: Record<string, (...args: any[]) => Promise<any>>; readFileSync(path: string, encoding?: string): Uint8Array | string; writeFileSync(path: string, data: string | Uint8Array): void; statSync(path: string): any; readdirSync(path: string, options?: any): any; createReadStream(path: string, options?: {start?: number; end?: number; highWaterMark?: number}): AsyncIterable<Uint8Array>; createWriteStream(path: string, options?: {flags?: string; highWaterMark?: number}): {write(chunk: string | Uint8Array): boolean; end(chunk?: string | Uint8Array): this; on(event: string, listener: (...args: any[]) => void): this}; watch(path: string, options: any, listener: (event: string, filename: string) => void): {close(): void}; }
export function createFsAdapter(vfs: VirtualFS): FsAdapter;
declare const fs: {createFsAdapter: typeof createFsAdapter};
export default fs;
