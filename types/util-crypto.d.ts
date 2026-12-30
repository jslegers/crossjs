/** Public declarations for crossjs/util/crypto. */
export interface CryptoAdapter {
  readonly subtle: SubtleCrypto | null;
  getRandomValues<T extends ArrayBufferView>(array: T): T;
  randomUUID(): string;
}
export declare function getCryptoProvider(provider?: Crypto): Crypto;
export declare function secureRandomBytes(length: number, provider?: Crypto): Uint8Array;
export declare function createCryptoAdapter(provider?: Crypto): CryptoAdapter;
export declare function createCrypto(provider?: Crypto): CryptoAdapter;
