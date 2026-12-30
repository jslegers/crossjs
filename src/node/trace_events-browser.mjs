import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:trace_events');
export const createTracing = api.createTracing;
export const getEnabledCategories = api.getEnabledCategories;
export default api;
