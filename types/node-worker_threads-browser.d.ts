export interface WorkerPort {
  postMessage(value: unknown, transferList?: Transferable[]): void;
  on(type: string, listener: (value: any) => void): this;
  addListener(type: string, listener: (value: any) => void): this;
  once(type: string, listener: (value: any) => void): this;
  off(type: string, listener: (value: any) => void): this;
  removeListener(type: string, listener: (value: any) => void): this;
  removeAllListeners(type?: string): this;
  start(): this; close(): void; ref(): this; unref(): this; hasRef(): boolean;
}
export declare const Worker: (new (url: string | URL, options?: any) => any) | undefined;
export declare const MessageChannel: (new () => { port1: MessagePort; port2: MessagePort }) | undefined;
export declare const MessagePort: (new (...args: any[]) => MessagePort) | undefined;
export declare const BroadcastChannel: (new (name: string) => BroadcastChannel) | undefined;
export interface MessagePort { postMessage(value: unknown, transferList?: Transferable[]): void; close(): void; start(): void; }
export declare const isMainThread: boolean;
export declare const parentPort: WorkerPort | null;
export declare const workerData: unknown;
export declare const threadId: number;
export declare const resourceLimits: Readonly<Record<string, never>>;
export declare const SHARE_ENV: symbol;
export declare const isInternalThread: false;
export declare function getEnvironmentData(key: unknown): unknown;
export declare function setEnvironmentData(key: unknown, value: unknown): void;
export declare function isMarkedAsUntransferable(value: unknown): false;
export declare function markAsUntransferable(value: unknown): never;
export declare function markAsUncloneable(value: unknown): never;
export declare function moveMessagePortToContext(port: unknown, context: unknown): never;
export declare function receiveMessageOnPort(port: unknown): never;
export declare function postMessageToThread(threadId: number, value: unknown, transferList?: Transferable[]): never;
declare const workerThreads: {
  Worker: typeof Worker; MessageChannel: typeof MessageChannel; MessagePort: typeof MessagePort;
  BroadcastChannel: typeof BroadcastChannel; isMainThread: boolean; parentPort: WorkerPort | null;
  workerData: unknown; threadId: number; resourceLimits: Readonly<Record<string, never>>;
  SHARE_ENV: symbol; isInternalThread: false;
  getEnvironmentData: typeof getEnvironmentData; setEnvironmentData: typeof setEnvironmentData;
  isMarkedAsUntransferable: typeof isMarkedAsUntransferable; markAsUntransferable: typeof markAsUntransferable;
  markAsUncloneable: typeof markAsUncloneable; moveMessagePortToContext: typeof moveMessagePortToContext;
  receiveMessageOnPort: typeof receiveMessageOnPort; postMessageToThread: typeof postMessageToThread;
};
export default workerThreads;
