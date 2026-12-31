export interface ParsedPath { root: string; dir: string; base: string; ext: string; name: string; }
export interface FormatInputPathObject { root?: string; dir?: string; base?: string; ext?: string; name?: string; }
export interface PortablePosixPath {
  readonly sep: '/';
  readonly delimiter: ':';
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
}
declare const path: PortablePosixPath & { readonly posix: PortablePosixPath };
export declare const sep: '/';
export declare const delimiter: ':';
export declare const posix: PortablePosixPath;
export declare const resolve: PortablePosixPath['resolve'];
export declare const normalize: PortablePosixPath['normalize'];
export declare const isAbsolute: PortablePosixPath['isAbsolute'];
export declare const join: PortablePosixPath['join'];
export declare const relative: PortablePosixPath['relative'];
export declare const toNamespacedPath: PortablePosixPath['toNamespacedPath'];
export declare const dirname: PortablePosixPath['dirname'];
export declare const basename: PortablePosixPath['basename'];
export declare const extname: PortablePosixPath['extname'];
export declare const format: PortablePosixPath['format'];
export declare const parse: PortablePosixPath['parse'];
export default path;
