/** Optional GPU.js integration. */
export interface GPUJSOptions { mode?: 'gpu' | 'cpu' | 'webgl' | 'webgl2' | 'webgpu' | 'webasm' | 'dev'; [key: string]: unknown }
export declare function loadGPUJS(importer?: (specifier: string) => Promise<any>): Promise<{ module: any; GPU: new (options?: GPUJSOptions) => any } | null>;
export declare function createGPU(options?: GPUJSOptions, importer?: (specifier: string) => Promise<any>): Promise<any>;
