/**
 * Explicitly unavailable DNS resolver APIs for browser and worker runtimes.
 * @module node.dns-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function dnsUnavailable() { throw unavailable(name); }; }
class Resolver { constructor() { throw unavailable('Resolver'); } }
const methodNames = [
  'lookup', 'lookupService', 'resolve', 'resolve4', 'resolve6', 'resolveAny',
  'resolveCname', 'resolveMx', 'resolveNaptr', 'resolveNs', 'resolvePtr',
  'resolveSoa', 'resolveSrv', 'resolveTxt', 'reverse', 'setServers', 'getServers'
];
const promises = { Resolver };
for (const name of methodNames) promises[name] = unsupported('promises.' + name);
Object.freeze(promises);
const api = { Resolver, promises };
for (const name of methodNames) api[name] = unsupported(name);
module.exports = api;
