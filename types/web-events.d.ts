/** CrossJS Event and EventTarget compatibility API. */
export interface EventInit {
  bubbles?: boolean;
  cancelable?: boolean;
  composed?: boolean;
}

export interface CustomEventInit<T = unknown> extends EventInit {
  detail?: T;
}

export interface EventListenerObject {
  handleEvent(event: Event): void;
}

export type EventListener = (this: EventTarget, event: Event) => void;
export type EventListenerOrObject = EventListener | EventListenerObject;

export interface EventListenerOptions {
  capture?: boolean;
}

export interface EventTargetAbortSignal {
  readonly aborted: boolean;
  addEventListener(type: 'abort', callback: () => void): void;
  removeEventListener(type: 'abort', callback: () => void): void;
}

export interface AddEventListenerOptions extends EventListenerOptions {
  once?: boolean;
  passive?: boolean;
  signal?: EventTargetAbortSignal;
}

export class Event {
  constructor(type: string, eventInitDict?: EventInit);
  readonly type: string;
  readonly target: EventTarget | null;
  readonly currentTarget: EventTarget | null;
  readonly srcElement: EventTarget | null;
  readonly eventPhase: number;
  readonly bubbles: boolean;
  readonly cancelable: boolean;
  readonly composed: boolean;
  readonly defaultPrevented: boolean;
  readonly isTrusted: boolean;
  readonly timeStamp: number;
  cancelBubble: boolean;
  returnValue: boolean;
  readonly NONE: number;
  readonly CAPTURING_PHASE: number;
  readonly AT_TARGET: number;
  readonly BUBBLING_PHASE: number;
  composedPath(): EventTarget[];
  stopPropagation(): void;
  stopImmediatePropagation(): void;
  preventDefault(): void;
  initEvent(type: string, bubbles?: boolean, cancelable?: boolean): void;
}

export class CustomEvent<T = unknown> extends Event {
  constructor(type: string, eventInitDict?: CustomEventInit<T>);
  readonly detail: T;
}

export class EventTarget {
  constructor();
  addEventListener(type: string, callback?: EventListenerOrObject | null, options?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: string, callback?: EventListenerOrObject | null, options?: boolean | EventListenerOptions): void;
  dispatchEvent(event: Event): boolean;
}

export function eventTargetSupport(target?: Record<string, unknown>): {
  EventTarget: boolean;
  Event: boolean;
  CustomEvent: boolean;
};
export function createEventTarget(): EventTarget;
export function createEvent<T extends Event = Event>(type: string, init?: EventInit): T;
export function installEventTarget(target?: Record<string, any>): { installed: string[] };
export function defineCustomEventTarget(...types: string[]): new () => EventTarget;
export function defineEventAttribute(target: object, type: string, eventClass?: unknown): void;
export function getEventAttributeValue(target: EventTarget, type: string): EventListenerOrObject | null;
export function setEventAttributeValue(target: EventTarget, type: string, callback: EventListenerOrObject | null): void;
export function setErrorHandler(handler?: (error: Error) => void): void;
export function setWarningHandler(handler?: (warning: { code: string; message: string; args: unknown[] }) => void): void;

export default EventTarget;
