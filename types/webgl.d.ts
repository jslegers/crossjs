/** Native-first WebGL context helpers. */
export interface WebGLResolveOptions {
  width?: number;
  height?: number;
  version?: 1 | 2;
  backend?: 'auto' | 'native' | 'headless';
  canvas?: any;
  target?: any;
  attributes?: WebGLContextAttributes;
  importer?: (specifier: string) => Promise<any>;
  fallbackToWebGL1?: boolean;
}
export interface ResolvedWebGLContext {
  context: any;
  canvas: any;
  source: 'native' | 'headless-gl';
  version: 1 | 2;
}
export declare function webGLSupport(target?: any): {
  webgl2: boolean;
  webgl1: boolean;
  offscreenCanvas: boolean;
  domCanvas: boolean;
  node: boolean;
  headlessGL: boolean | null;
  contextProbeRequired: true;
};
export declare function loadHeadlessGL(importer?: (specifier: string) => Promise<any>): Promise<{ createGL: Function; module: any; source: 'headless-gl' } | null>;
export declare function resolveWebGL(options?: WebGLResolveOptions): Promise<ResolvedWebGLContext>;
export declare function createWebGLContext(width: number, height: number, options?: Omit<WebGLResolveOptions, 'width' | 'height'>): Promise<any>;
export declare function destroyWebGLContext(context: any): boolean;
export declare function probeWebGL(options?: Omit<WebGLResolveOptions, 'width' | 'height'>): Promise<{ available: boolean; version: 1 | 2 | null; source: 'native' | 'headless-gl' | null; error?: string }>;
