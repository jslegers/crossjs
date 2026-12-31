# CrossJS PostgreSQL runtime

This directory retains an isolated PostgreSQL implementation and its dependency closure. PostgreSQL support is currently outside the active CrossJS development scope; the implementation is preserved pending an explicit decision about whether to remove it entirely or keep it as a dormant, separately maintained feature.

These dependencies are deliberately kept out of the general `vendor/node_modules` tree and the vendor lockfile. The vendor staging graph no longer includes LinkedQL or its PostgreSQL, MySQL, and MariaDB client adapters.

- `pg` and `pg-cursor` provide query and cursor drivers for the retained implementation.
- Node.js 22+ prefers upstream `pg-logical-replication` when its published runtime entry point is present.
- Node.js 18/20 use `compat/`, a pgoutput-focused compatibility implementation. It preserves PostgreSQL's exclusive WAL end LSN when acknowledging replication progress.
- `node_modules/`, `package.json`, and `package-lock.json` own the isolated PostgreSQL runtime dependency closure.

The runtime entry point imports the query driver through `index.js`; WAL replication is loaded lazily. `npm run build:postgres-runtime` rebuilds the CommonJS `pg-protocol` entry point omitted from the source snapshot.
