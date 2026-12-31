# CrossJS PostgreSQL runtime

This directory owns the PostgreSQL-only dependency closure used by the vendored LinkedQL PostgreSQL client. Keep these packages out of `vendor/node_modules` so MySQL, MariaDB, browser, and other CrossJS entry points do not resolve PostgreSQL packages as a side effect.

- `pg` and `pg-cursor` provide query and cursor drivers.
- Node.js 22+ prefers upstream `pg-logical-replication` when its published runtime entry point is present.
- Node.js 18/20 use `compat/`, a pgoutput-focused compatibility implementation. It preserves PostgreSQL's exclusive WAL end LSN when acknowledging replication progress.
- `node_modules/`, `package.json`, and `package-lock.json` own the isolated runtime dependency closure.

`PGClient` imports the query driver through `index.js`; WAL replication is loaded lazily. `npm run build:postgres-runtime` rebuilds the CommonJS `pg-protocol` entry point omitted from the source snapshot.
