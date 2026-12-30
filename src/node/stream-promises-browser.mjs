import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:stream/promises');
export const finished = api.finished;
export const pipeline = api.pipeline;
export default api;
