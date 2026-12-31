/** Public declarations for crossjs/util/crypto. */
export interface CryptoCapabilities {
  readonly available: boolean;
  readonly random: boolean;
  readonly randomUUID: boolean;
  readonly subtle: boolean;
  readonly digest: boolean;
  readonly generateKey: boolean;
  readonly importKey: boolean;
  readonly exportKey: boolean;
  readonly encrypt: boolean;
  readonly decrypt: boolean;
  readonly sign: boolean;
  readonly verify: boolean;
  readonly deriveBits: boolean;
  readonly deriveKey: boolean;
  readonly wrapKey: boolean;
  readonly unwrapKey: boolean;
}
export interface CryptoAdapter {
  readonly provider: Crypto;
  readonly subtle: SubtleCrypto | null;
  getRandomValues<T extends ArrayBufferView>(array: T): T;
  randomUUID(): string;
}
export declare function resolveCryptoProvider(target?: { crypto?: Crypto } | null, provider?: Crypto): Crypto | null;
export declare function getCryptoProvider(provider?: Crypto, target?: { crypto?: Crypto } | null): Crypto;
export declare function getCryptoCapabilities(provider?: Crypto, target?: { crypto?: Crypto } | null): CryptoCapabilities;
export declare function secureRandomBytes(length: number, provider?: Crypto): Uint8Array;
export declare function createCryptoAdapter(provider?: Crypto): CryptoAdapter;
export declare function createCrypto(provider?: Crypto): CryptoAdapter;
