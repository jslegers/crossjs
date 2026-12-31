/** Explicitly unavailable DNS promise APIs for browser and worker runtimes. */
function unavailable(name) {
  return Object.assign(new Error('dns/promises.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function dnsPromiseUnavailable() { throw unavailable(name); }; }
export class Resolver { constructor() { throw unavailable('Resolver'); } }
export const lookup = unsupported('lookup');
export const lookupService = unsupported('lookupService');
export const getDefaultResultOrder = unsupported('getDefaultResultOrder');
export const setDefaultResultOrder = unsupported('setDefaultResultOrder');
export const setServers = unsupported('setServers');
export const getServers = unsupported('getServers');
export const resolve = unsupported('resolve');
export const resolve4 = unsupported('resolve4');
export const resolve6 = unsupported('resolve6');
export const resolveAny = unsupported('resolveAny');
export const resolveCaa = unsupported('resolveCaa');
export const resolveCname = unsupported('resolveCname');
export const resolveMx = unsupported('resolveMx');
export const resolveNaptr = unsupported('resolveNaptr');
export const resolveNs = unsupported('resolveNs');
export const resolvePtr = unsupported('resolvePtr');
export const resolveSoa = unsupported('resolveSoa');
export const resolveSrv = unsupported('resolveSrv');
export const resolveTlsa = unsupported('resolveTlsa');
export const resolveTxt = unsupported('resolveTxt');
export const reverse = unsupported('reverse');
export const NODATA = 'ENODATA';
export const FORMERR = 'EFORMERR';
export const SERVFAIL = 'ESERVFAIL';
export const NOTFOUND = 'ENOTFOUND';
export const NOTIMP = 'ENOTIMP';
export const REFUSED = 'EREFUSED';
export const BADQUERY = 'EBADQUERY';
export const BADNAME = 'EBADNAME';
export const BADFAMILY = 'EBADFAMILY';
export const BADRESP = 'EBADRESP';
export const CONNREFUSED = 'ECONNREFUSED';
export const TIMEOUT = 'ETIMEOUT';
export const EOF = 'EOF';
export const FILE = 'EFILE';
export const NOMEM = 'ENOMEM';
export const DESTRUCTION = 'EDESTRUCTION';
export const BADSTR = 'EBADSTR';
export const BADFLAGS = 'EBADFLAGS';
export const NONAME = 'ENONAME';
export const BADHINTS = 'EBADHINTS';
export const NOTINITIALIZED = 'ENOTINITIALIZED';
export const LOADIPHLPAPI = 'ELOADIPHLPAPI';
export const ADDRGETNETWORKPARAMS = 'EADDRGETNETWORKPARAMS';
export const CANCELLED = 'ECANCELLED';
const api = { Resolver, lookup, lookupService, getDefaultResultOrder, setDefaultResultOrder, setServers,
  getServers, resolve, resolve4, resolve6, resolveAny, resolveCaa, resolveCname, resolveMx,
  resolveNaptr, resolveNs, resolvePtr, resolveSoa, resolveSrv, resolveTlsa, resolveTxt, reverse,
  NODATA, FORMERR, SERVFAIL, NOTFOUND, NOTIMP, REFUSED, BADQUERY, BADNAME, BADFAMILY, BADRESP,
  CONNREFUSED, TIMEOUT, EOF, FILE, NOMEM, DESTRUCTION, BADSTR, BADFLAGS, NONAME, BADHINTS,
  NOTINITIALIZED, LOADIPHLPAPI, ADDRGETNETWORKPARAMS, CANCELLED };
export default api;
