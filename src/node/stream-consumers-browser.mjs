import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:stream/consumers');
export const arrayBuffer = api.arrayBuffer;
export const blob = api.blob;
export const buffer = api.buffer;
export const json = api.json;
export const text = api.text;
export default api;
