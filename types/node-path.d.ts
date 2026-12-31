export interface ParsedPath { root: string; dir: string; base: string; ext: string; name: string; }
export interface FormatInputPathObject { root?: string; dir?: string; base?: string; ext?: string; name?: string; }
export interface PlatformPath {
  readonly sep: string;
  readonly delimiter: string;
  resolve(...paths: string[]): string;
  normalize(path: string): string;
  isAbsolute(path: string): boolean;
  join(...paths: string[]): string;
  relative(from: string, to: string): string;
  toNamespacedPath(path: string): string;
  dirname(path: string): string;
  basename(path: string, suffix?: string): string;
  extname(path: string): string;
  format(pathObject: FormatInputPathObject): string;
  parse(path: string): ParsedPath;
  matchesGlob?(path: string, pattern: string): boolean;
}
export interface PathModule extends PlatformPath {
  readonly posix: PlatformPath;
  readonly win32: PlatformPath;
}
declare const path: PathModule;
export declare const sep: string;
export declare const delimiter: string;
export declare const posix: PlatformPath;
export declare const win32: PlatformPath;
export declare const resolve: PlatformPath['resolve'];
export declare const normalize: PlatformPath['normalize'];
export declare const isAbsolute: PlatformPath['isAbsolute'];
export declare const join: PlatformPath['join'];
export declare const relative: PlatformPath['relative'];
export declare const toNamespacedPath: PlatformPath['toNamespacedPath'];
export declare const dirname: PlatformPath['dirname'];
export declare const basename: PlatformPath['basename'];
export declare const extname: PlatformPath['extname'];
export declare const format: PlatformPath['format'];
export declare const parse: PlatformPath['parse'];
export default path;
