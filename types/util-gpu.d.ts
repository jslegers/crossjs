/** Bundled GPU.js integration with a deterministic CPU mock backend. */
export interface GPUJSOptions { mode?: 'gpu' | 'cpu' | 'webgl' | 'webgl2' | 'webgpu' | 'webasm' | 'dev'; [key: string]: unknown }
export interface GPUJSModule { GPU: new (options?: GPUJSOptions) => any; [key: string]: any }
export interface GPUMockSettings {
  output?: number[] | { x?: number; y?: number; z?: number };
  constants?: Record<string, unknown>;
  graphical?: boolean;
  canvas?: unknown;
  context?: { createImageData?(width: number, height: number): ImageData | { data: Uint8ClampedArray } };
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
export declare function loadGPUJS(importer?: (specifier: string) => Promise<any>): Promise<{ module: any; GPU: new (options?: GPUJSOptions) => any } | null>;
export declare function createGPU(options?: GPUJSOptions, importer?: (specifier: string) => Promise<any>): Promise<any>;
export declare function createGPUMock(fn: (...args: any[]) => unknown, settings?: GPUMockSettings): GPUMockKernel;
export declare function gpuMock(fn: (...args: any[]) => unknown, settings?: GPUMockSettings): GPUMockKernel;
