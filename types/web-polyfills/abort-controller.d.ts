import { AbortController, AbortSignal } from '../index';
export { AbortController, AbortSignal };
export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
declare const api: { AbortController: typeof AbortController; AbortSignal: typeof AbortSignal; detect: typeof detect; install: typeof install };
export default api;
