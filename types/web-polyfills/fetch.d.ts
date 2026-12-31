export { Headers, Request, Response } from '../index';
export declare function fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
export declare const available: true;
export declare function detect(): false;
export declare function install(target?: any): any;
declare const api: { fetch: typeof fetch; Headers: typeof Headers; Request: typeof Request; Response: typeof Response; available: true; detect: typeof detect; install: typeof install };
export default api;
