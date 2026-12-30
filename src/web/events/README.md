# Event and EventTarget support

The public entry point is `crossjs/web/events` (ESM and CommonJS package
conditions are retained). The implementation is internalized from
[mysticatea/event-target-shim](https://github.com/mysticatea/event-target-shim)
6.0.2; its MIT license and pinned upstream metadata are stored beside the
implementation.

- `EventTarget` is the shim class and supports WHATWG listener registration,
  removal and dispatch, including `once`, `passive`, `signal`, listener objects
  and event attributes.
- `Event` and `CustomEvent` prefer native constructors when the host provides
  them. `createEventTarget()` likewise prefers the host-native EventTarget.
- `installEventTarget()` only fills missing global constructors; it never
  replaces native ones.
- IndexedDB's internal request classes use the same internalized shim so event
  attributes and listeners share one implementation.
- EventTarget dispatch is standalone; DOM node-tree propagation is outside
  this package's scope.

The upstream implementation is kept in `upstream.cjs`. CrossJS's small
compatibility corrections ensure passive listeners cannot cancel wrapped
native events and invalid dispatch arguments are rejected before listener
lookup.
