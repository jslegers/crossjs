export type ComputeBackendKind = 'javascript' | 'wasm' | 'webgpu' | 'webgl' | 'native' | 'custom';
export interface ComputeBackendCapabilities {
  operations: readonly string[];
  /** Empty means the backend does not constrain dtype. '*' explicitly accepts every dtype. */
  dtypes?: readonly string[];
  memoryDomains: readonly string[];
}
export interface ComputeBackendRegistration {
  name: string;
  kind?: ComputeBackendKind;
  priority?: number;
  capabilities?: ComputeBackendCapabilities;
  operations?: Record<string, (inputs: unknown, context: ComputeExecutionContext) => unknown | Promise<unknown>>;
  execute?: (inputs: unknown, context: ComputeExecutionContext) => unknown | Promise<unknown>;
}
export interface ComputeExecutionContext {
  readonly operation: string;
  readonly dtype?: string;
  readonly memoryDomain: string;
  readonly options: Record<string, unknown>;
  readonly backend: { readonly name: string; readonly kind: ComputeBackendKind; readonly priority: number; readonly capabilities: ComputeBackendCapabilities };
}
export declare class ComputeRegistry {
  register(backend: ComputeBackendRegistration): this;
  unregister(name: string): boolean;
  clear(): this;
  has(name: string): boolean;
  list(): Array<{ readonly name: string; readonly kind: ComputeBackendKind; readonly priority: number; readonly capabilities: ComputeBackendCapabilities }>;
  select(operation: string, options?: { dtype?: string; memoryDomain?: string; preference?: string[]; exclude?: string[] }): { readonly name: string; readonly kind: ComputeBackendKind; readonly priority: number; readonly capabilities: ComputeBackendCapabilities } | null;
  execute<T = unknown>(operation: string, inputs: unknown, options?: { dtype?: string; memoryDomain?: string; preference?: string[]; exclude?: string[]; kernelOptions?: Record<string, unknown> }): Promise<{ backend: string; result: T }>;
}
