import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:wasi');
export const WASI = api.WASI;
export default api;
