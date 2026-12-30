/**
 * Explicitly unavailable DNS resolver APIs for browser and worker runtimes.
 * @module node.dns-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function dnsUnavailable() { throw unavailable(name); }; }
export class Resolver { constructor() { throw unavailable('Resolver'); } }
const methodNames = [
  'lookup', 'lookupService', 'resolve', 'resolve4', 'resolve6', 'resolveAny',
  'resolveCname', 'resolveMx', 'resolveNaptr', 'resolveNs', 'resolvePtr',
  'resolveSoa', 'resolveSrv', 'resolveTxt', 'reverse', 'setServers', 'getServers'
];
const promiseApi = { Resolver };
for (const name of methodNames) promiseApi[name] = unsupported('promises.' + name);
export const promises = Object.freeze(promiseApi);
const api = { Resolver, promises };
for (const name of methodNames) api[name] = unsupported(name);
export const lookup = api.lookup;
export const lookupService = api.lookupService;
export const resolve = api.resolve;
export const resolve4 = api.resolve4;
export const resolve6 = api.resolve6;
export const resolveAny = api.resolveAny;
export const resolveCname = api.resolveCname;
export const resolveMx = api.resolveMx;
export const resolveNaptr = api.resolveNaptr;
export const resolveNs = api.resolveNs;
export const resolvePtr = api.resolvePtr;
export const resolveSoa = api.resolveSoa;
export const resolveSrv = api.resolveSrv;
export const resolveTxt = api.resolveTxt;
export const reverse = api.reverse;
export const setServers = api.setServers;
export const getServers = api.getServers;
export default api;
