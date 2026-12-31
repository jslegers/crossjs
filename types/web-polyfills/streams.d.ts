import { ReadableStream, WritableStream, TransformStream } from '../index';
export { ReadableStream, WritableStream, TransformStream };
export declare function transferArrayBuffer(buffer: ArrayBuffer): ArrayBuffer;
export declare const available: true;
export declare function detect(): false;
export declare function install(target?: any): any;
declare const api: { ReadableStream: typeof ReadableStream; WritableStream: typeof WritableStream; TransformStream: typeof TransformStream; transferArrayBuffer: typeof transferArrayBuffer; available: true; detect: typeof detect; install: typeof install };
export default api;
