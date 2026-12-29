import { ReadlineOptions, Interface as CallbackInterface } from './node-readline';
export declare class Interface extends CallbackInterface {
  question(query: string, options?: { signal?: AbortSignal }): Promise<string>;
}
export declare function createInterface(options: ReadlineOptions): Interface;
declare const promises: { Interface: typeof Interface; createInterface: typeof createInterface };
export default promises;
