function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export class DatabaseSync { constructor() { throw unavailable('sqlite.DatabaseSync'); } }
export class StatementSync { constructor() { throw unavailable('sqlite.StatementSync'); } }
export class SQLTagStore { constructor() { throw unavailable('sqlite.SQLTagStore'); } }
export function backup() { throw unavailable('sqlite.backup'); }
export function setSQLite3MultipleCiphers() { throw unavailable('sqlite.setSQLite3MultipleCiphers'); }
export function constants() { throw unavailable('sqlite.constants'); }
const api = { DatabaseSync, StatementSync, SQLTagStore, backup, setSQLite3MultipleCiphers, constants };
export default api;
