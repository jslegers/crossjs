/** Shared WebGPU capability and device helpers. */
export declare function getWebGPU(target?: any): any | null;
export declare function webGPUAvailable(target?: any): boolean;
export declare function requestGPUAdapter(gpuOrTarget?: any, options?: any): Promise<any>;
export declare function requestGPUDevice(adapter: any, descriptor?: any): Promise<any>;
export declare function loadDawn(importer?: (specifier: string) => Promise<any>): Promise<{ module: any; create: (options?: string[]) => any; globals: Record<string, any> } | null>;
export declare function createDawnGPU(target?: any, options?: string[], importer?: (specifier: string) => Promise<any>, loadedDawn?: any): Promise<any | null>;
