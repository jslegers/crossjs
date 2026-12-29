export interface ReadlineOptions {
  input: any;
  output?: any;
  terminal?: boolean;
  crlfDelay?: number;
  historySize?: number;
  prompt?: string;
  encoding?: string;
}
export class Interface implements AsyncIterable<string> {
  readonly input: any;
  readonly output: any;
  readonly terminal: boolean;
  readonly history: string[];
  readonly closed?: boolean;
  on(event: 'line', listener: (line: string) => void): this;
  on(event: 'close' | 'pause' | 'resume', listener: () => void): this;
  once(event: string, listener: (...args: any[]) => void): this;
  off(event: string, listener: (...args: any[]) => void): this;
  setPrompt(prompt: string): void;
  getPrompt(): string;
  prompt(preserveCursor?: boolean): void;
  write(data: string | Uint8Array, key?: any): void;
  question(query: string, callback: (answer: string) => void): void;
  question(query: string, options: { signal?: AbortSignal }, callback: (error: Error | null, answer?: string) => void): void;
  pause(): this;
  resume(): this;
  close(): void;
  [Symbol.asyncIterator](): AsyncIterator<string>;
}
export class PromiseInterface extends Interface {
  question(query: string, options?: { signal?: AbortSignal }): Promise<string>;
}
export function createInterface(options: ReadlineOptions): Interface;
export function createInterface(input: any, output?: any, completer?: Function, terminal?: boolean): Interface;
export const promises: {
  Interface: typeof PromiseInterface;
  createInterface(options: ReadlineOptions): PromiseInterface;
};
declare const readline: { Interface: typeof Interface; createInterface: typeof createInterface; promises: typeof promises };
export default readline;
