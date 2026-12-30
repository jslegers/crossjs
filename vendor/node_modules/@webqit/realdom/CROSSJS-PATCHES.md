# CrossJS local patches

Upstream source: @webqit/realdom 2.1.40 (MIT).

CrossJS retains the upstream implementation and license, with these local changes:

1. `src/index.js` accepts a `polyfills` option so CrossJS can initialize the reactive DOM APIs without modifying host prototypes. The upstream default remains enabled for direct upstream-style initialization; the CrossJS adapter explicitly disables it.
2. Live query helpers are tracked so the new `realdom.destroy()` lifecycle method can abort them and release their observers.
3. The RealDOM scheduler is demand-driven instead of keeping a perpetual `requestAnimationFrame` loop alive while idle. It batches read/write callbacks, exposes `destroy()`, and cancels pending frames.
4. Removes an accidental trailing `HTMLUnknownElement` identifier in `isNodeInterface()`.

The adapter lives in `src/web/dom-realtime.js`; consumers should use the CrossJS adapter rather than importing this internal path directly.
