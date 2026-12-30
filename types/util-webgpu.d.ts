/** Shared WebGPU capability and device helpers. */
export declare function getWebGPU(target?: any): GPU | null;
export declare function webGPUAvailable(target?: any): boolean;
export declare function requestGPUAdapter(gpuOrTarget?: GPU | any, options?: GPURequestAdapterOptions): Promise<GPUAdapter>;
export declare function requestGPUDevice(adapter: GPUAdapter, descriptor?: GPUDeviceDescriptor): Promise<GPUDevice>;
export declare function loadDawn(): Promise<{ module: any; create: (options?: string[]) => GPU; globals: Record<string, any> } | null>;
export declare function createDawnGPU(target?: any, options?: string[]): Promise<GPU | null>;
