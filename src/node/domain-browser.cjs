'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function create() { throw unavailable('domain.create'); }
class Domain { constructor() { throw unavailable('Domain'); } }
module.exports = { create, Domain, active: null };
