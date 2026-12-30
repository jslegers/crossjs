/** Explicitly unavailable native node.js asynchronous context and lifecycle hooks api passthrough. for browser and worker runtimes. */
import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:async_hooks');
export const AsyncLocalStorage = api.AsyncLocalStorage;
export const AsyncResource = api.AsyncResource;
export const createHook = api.createHook;
export const executionAsyncId = api.executionAsyncId;
export const triggerAsyncId = api.triggerAsyncId;
export const executionAsyncResource = api.executionAsyncResource;
export const asyncWrapProviders = api.asyncWrapProviders;
export default api;
