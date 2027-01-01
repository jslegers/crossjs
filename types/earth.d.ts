/** CrossJS Earth domain adapter — pure JS reference with optional WASM/WebGPU backends. */

export const VERSION: string;

export interface EarthCapabilities {
  readonly version: string;
  readonly name: 'earth';
  readonly backends: readonly string[];
  readonly hasWebGPU: boolean;
  readonly hasWASM: boolean;
  readonly note: string;
}

export function getCapabilities(options?: { global?: typeof globalThis }): EarthCapabilities;

export type EarthBackendPreference = 'js' | 'wasm' | 'webgpu' | 'auto';

export function resolveBackend(
  preference?: EarthBackendPreference,
  options?: { global?: typeof globalThis }
): 'js' | 'wasm' | 'webgpu';

declare const earth: {
  VERSION: typeof VERSION;
  getCapabilities: typeof getCapabilities;
  resolveBackend: typeof resolveBackend;
};

export default earth;
