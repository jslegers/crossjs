function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function create() { throw unavailable('domain.create'); }
export class Domain { constructor() { throw unavailable('Domain'); } }
export const active = null;
const api = { create, Domain, active };
export default api;
