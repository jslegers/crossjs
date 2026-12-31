/** Explicitly unavailable DNS promise APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) {
  return Object.assign(new Error('dns/promises.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function dnsPromiseUnavailable() { throw unavailable(name); }; }
class Resolver { constructor() { throw unavailable('Resolver'); } }
const methods = ['lookup','lookupService','getDefaultResultOrder','setDefaultResultOrder','setServers',
  'getServers','resolve','resolve4','resolve6','resolveAny','resolveCaa','resolveCname','resolveMx',
  'resolveNaptr','resolveNs','resolvePtr','resolveSoa','resolveSrv','resolveTlsa','resolveTxt','reverse'];
const api = { Resolver };
for (const name of methods) api[name] = unsupported(name);
Object.assign(api, {
  NODATA:'ENODATA', FORMERR:'EFORMERR', SERVFAIL:'ESERVFAIL', NOTFOUND:'ENOTFOUND',
  NOTIMP:'ENOTIMP', REFUSED:'EREFUSED', BADQUERY:'EBADQUERY', BADNAME:'EBADNAME',
  BADFAMILY:'EBADFAMILY', BADRESP:'EBADRESP', CONNREFUSED:'ECONNREFUSED', TIMEOUT:'ETIMEOUT',
  EOF:'EOF', FILE:'EFILE', NOMEM:'ENOMEM', DESTRUCTION:'EDESTRUCTION', BADSTR:'EBADSTR',
  BADFLAGS:'EBADFLAGS', NONAME:'ENONAME', BADHINTS:'EBADHINTS', NOTINITIALIZED:'ENOTINITIALIZED',
  LOADIPHLPAPI:'ELOADIPHLPAPI', ADDRGETNETWORKPARAMS:'EADDRGETNETWORKPARAMS', CANCELLED:'ECANCELLED'
});
module.exports = api;
