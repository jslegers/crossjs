# IndexedDB implementation

This source was internalized from the BigEasy IndexedDB package (version
`0.0.1`, MIT) into the Web component. The upstream package version is recorded; an immutable upstream commit is not currently pinned. The public ESM adapter is
`../indexeddb.js`; the CommonJS implementation files in this directory are
loaded locally and are not resolved through an external `indexeddb` package.

The implementation's supporting packages remain in `vendor/node_modules` and
are resolved by explicit local paths. Legacy `destructible` imports use the
single CrossJS implementation in `src/util/destructible.cjs`.

This is an experimental, limited Node persistence backend, not a complete
IndexedDB specification implementation. Browser environments continue to use
their native IndexedDB implementation.
