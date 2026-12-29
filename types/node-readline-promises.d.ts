import { ReadlineOptions, PromiseInterface } from './node-readline';
export { PromiseInterface as Interface };
export declare function createInterface(options: ReadlineOptions): PromiseInterface;
declare const promises: { Interface: typeof PromiseInterface; createInterface: typeof createInterface };
export default promises;
