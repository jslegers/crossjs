import type { CryptoCapabilities } from './util-crypto';

export type WebCryptoSupport = Pick<CryptoCapabilities,
  'random' | 'randomUUID' | 'subtle' | 'digest' | 'encrypt' | 'decrypt' | 'sign' | 'verify'
> & {
  crypto: boolean;
  getRandomValues: boolean;
  pureJsSubtle: false;
};
export interface WebCryptoFacade {
  readonly isSupported: boolean;
  readonly support: WebCryptoSupport;
  readonly provider: Crypto | null;
  readonly subtle: SubtleCrypto | null;
  getRandomValues<T extends ArrayBufferView>(array: T): T;
  randomUUID(): string;
  ensure(): Promise<{ source: 'native' | 'injected' | 'node:crypto.webcrypto'; crypto: Crypto }>;
}
export declare function webCryptoSupport(target?: typeof globalThis, provider?: Crypto): WebCryptoSupport;
export declare function getCrypto(target?: typeof globalThis, provider?: Crypto): Crypto;
export declare function createWebCryptoAdapter(target?: typeof globalThis, provider?: Crypto): WebCryptoFacade;
export declare function ensureWebCrypto(target?: typeof globalThis, provider?: Crypto): Promise<{ source: 'native' | 'injected'; crypto: Crypto }>;
