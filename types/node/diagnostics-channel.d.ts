export type ChannelName = string | symbol;
export type ChannelListener<T = unknown> = (message: T, name: ChannelName) => void;
export interface AsyncContextStore<T = unknown> { run<R>(context: T, callback: () => R): R; }
export declare class Channel<T = unknown> {
  readonly name: ChannelName;
  readonly hasSubscribers: boolean;
  subscribe(listener: ChannelListener<T>): void;
  unsubscribe(listener: ChannelListener<T>): boolean;
  bindStore<S>(store: AsyncContextStore<S>, transform?: (message: T) => S): void;
  unbindStore<S>(store: AsyncContextStore<S>): boolean;
  publish(message: T): void;
  runStores<R>(message: T, callback: (...args: any[]) => R, thisArg?: unknown, ...args: any[]): R;
}
export type TraceEvent = 'start' | 'end' | 'asyncStart' | 'asyncEnd' | 'error';
export type TraceHandlers = Partial<Record<TraceEvent, ChannelListener<any>>>;
export interface TracingChannel {
  readonly start: Channel;
  readonly end: Channel;
  readonly asyncStart: Channel;
  readonly asyncEnd: Channel;
  readonly error: Channel;
  readonly hasSubscribers: boolean;
  subscribe(handlers: TraceHandlers): void;
  unsubscribe(handlers: TraceHandlers): boolean;
  traceSync<T>(callback: (...args: any[]) => T, context?: Record<string, unknown>, thisArg?: unknown, ...args: any[]): T;
  tracePromise<T>(callback: (...args: any[]) => T | PromiseLike<T>, context?: Record<string, unknown>, thisArg?: unknown, ...args: any[]): T | PromiseLike<T>;
  traceCallback<T>(callback: (...args: any[]) => T, position?: number, context?: Record<string, unknown>, thisArg?: unknown, ...args: any[]): T;
}
export declare function channel<T = unknown>(name: ChannelName): Channel<T>;
export declare function hasSubscribers(name: ChannelName): boolean;
export declare function subscribe<T = unknown>(name: ChannelName, listener: ChannelListener<T>): void;
export declare function unsubscribe<T = unknown>(name: ChannelName, listener: ChannelListener<T>): boolean;
export declare function tracingChannel(nameOrChannels: string | Partial<Record<TraceEvent, Channel>>): TracingChannel;
declare const api: { channel: typeof channel; hasSubscribers: typeof hasSubscribers; subscribe: typeof subscribe; unsubscribe: typeof unsubscribe; tracingChannel: typeof tracingChannel; Channel: typeof Channel };
export default api;
