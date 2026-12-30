import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:domain');
export const create = api.create;
export const Domain = api.Domain;
export const active = api.active;
export default api;
