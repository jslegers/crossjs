/** Bundled GPU.js integration with a deterministic CPU mock backend. */
export interface GPUJSOptions { mode?: 'gpu' | 'cpu' | 'webgl' | 'webgl2' | 'webgpu' | 'webasm' | 'dev'; [key: string]: unknown }
export interface GPUJSModule { GPU: new (options?: GPUJSOptions) => any; [key: string]: any }
export interface GPUMockSettings {
  output?: number[] | { x?: number; y?: number; z?: number };
  constants?: Record<string, unknown>;
  graphical?: boolean;
  canvas?: unknown;
  context?: { createImageData?(width: number, height: number): { data: Uint8ClampedArray } };
}
export interface GPUMockKernel extends Function {
  output: { x: number; y?: number; z?: number };
  thread: { x: number; y: number; z: number };
  exec(...args: unknown[]): Promise<unknown>;
  setOutput(output: number[] | { x?: number; y?: number; z?: number }): void;
  setConstants(value: unknown): this;
  setGraphical(value: boolean): this;
  setCanvas(value: unknown): this;
  setContext(value: unknown): this;
  destroy(): void;
  getPixels(flip?: boolean): Uint8ClampedArray;
  color(r: number, g: number, b: number, a?: number): void;
}
export interface GPUCapabilities {
  webgpu: boolean;
  webgl2: boolean;
  webgl: boolean;
  webassembly: boolean;
  node: boolean;
  nativeFirstOrder: readonly string[];
  headlessGL: boolean | null;
}
export declare function getGPUCapabilities(target?: any): GPUCapabilities;
export interface ComputeBackendOptions {
  target?: any;
  preference?: Array<'webgpu' | 'webgl' | 'wasm' | 'cpu'>;
  tryDawn?: boolean;
  adapterOptions?: Record<string, unknown>;
  dawnOptions?: string[];
  width?: number;
  height?: number;
  webglVersion?: 1 | 2;
  webglBackend?: 'auto' | 'native' | 'headless';
  canvas?: any;
  attributes?: WebGLContextAttributes;
  webglImporter?: (specifier: string) => Promise<any>;
  wasmModule?: WebAssembly.Module | BufferSource;
  wasmImports?: WebAssembly.Imports;
  fallbackToWebGL1?: boolean;
}
export declare function resolveComputeBackend(options?: ComputeBackendOptions): Promise<Record<string, any>>;
export declare function loadGPUJS(importer?: (specifier: string) => Promise<any>): Promise<{ module: any; GPU: new (options?: GPUJSOptions) => any } | null>;
export declare function createGPU(options?: GPUJSOptions, importer?: (specifier: string) => Promise<any>): Promise<any>;
export declare function createGPUMock(fn: (...args: any[]) => unknown, settings?: GPUMockSettings): GPUMockKernel;
export declare function gpuMock(fn: (...args: any[]) => unknown, settings?: GPUMockSettings): GPUMockKernel;
