import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:inspector');
export const open = api.open;
export const close = api.close;
export const url = api.url;
export const waitForDebugger = api.waitForDebugger;
export const Session = api.Session;
export const console = api.console;
export default api;
