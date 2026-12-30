'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
class DatabaseSync { constructor() { throw unavailable('sqlite.DatabaseSync'); } }
class StatementSync { constructor() { throw unavailable('sqlite.StatementSync'); } }
class SQLTagStore { constructor() { throw unavailable('sqlite.SQLTagStore'); } }
function backup() { throw unavailable('sqlite.backup'); }
function setSQLite3MultipleCiphers() { throw unavailable('sqlite.setSQLite3MultipleCiphers'); }
function constants() { throw unavailable('sqlite.constants'); }
module.exports = { DatabaseSync, StatementSync, SQLTagStore, backup, setSQLite3MultipleCiphers, constants };
