export declare class StringDecoder {
  constructor(encoding?: string);
  readonly encoding: string;
  write(buffer: Uint8Array | ArrayBufferView): string;
  end(buffer?: Uint8Array | ArrayBufferView): string;
  text(buffer: Uint8Array | ArrayBufferView): string;
}
declare const api: { StringDecoder: typeof StringDecoder };
export default api;
