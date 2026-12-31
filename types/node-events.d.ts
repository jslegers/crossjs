export type EventName = string | symbol;
export type Listener = (...args: any[]) => any;
export interface EventEmitterOptions { captureRejections?: boolean; }
export declare class EventEmitter {
  static defaultMaxListeners: number;
  static errorMonitor: symbol;
  static captureRejectionSymbol: symbol;
  static listenerCount(emitter: EventEmitter, eventName: EventName): number;
  static getEventListeners(emitter: EventEmitter, eventName: EventName): Listener[];
  static getMaxListeners(emitter: EventEmitter): number;
  static setMaxListeners(count: number): void;
  static createFallback(options?: EventEmitterOptions): EventEmitter;
  constructor(options?: EventEmitterOptions);
  addListener(eventName: EventName, listener: Listener): this;
  on(eventName: EventName, listener: Listener): this;
  once(eventName: EventName, listener: Listener): this;
  prependListener(eventName: EventName, listener: Listener): this;
  prependOnceListener(eventName: EventName, listener: Listener): this;
  emit(eventName: EventName, ...args: any[]): boolean;
  removeListener(eventName: EventName, listener: Listener): this;
  off(eventName: EventName, listener: Listener): this;
  removeAllListeners(eventName?: EventName): this;
  listeners(eventName: EventName): Listener[];
  rawListeners(eventName: EventName): Listener[];
  listenerCount(eventName: EventName, listener?: Listener): number;
  eventNames(): EventName[];
  setMaxListeners(count: number): this;
  getMaxListeners(): number;
  defineEvent(eventName: EventName): this;
  defineEvents(eventNames: EventName[]): this;
  getListeners(eventName: EventName | RegExp): Listener[] | Record<string, Listener[]>;
  addListeners(eventName: EventName | Record<string, Listener | Listener[]>, listeners?: Listener | Listener[]): this;
  removeListeners(eventName: EventName | Record<string, Listener | Listener[]>, listeners?: Listener | Listener[]): this;
  emitEvent(eventName: EventName | RegExp, args?: any[]): this;
}
export { EventEmitter as default };
