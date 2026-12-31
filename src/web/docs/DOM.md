# Reactive DOM support

CrossJS includes an optional adapter around the internalized **@webqit/realdom 2.1.40** package. It adds live DOM queries, mutation and attribute observation, DOM-ready helpers, and scheduled read/write phases on top of a real DOM.

It is not a DOM implementation: it requires a host-provided `Document`, `querySelector` / `querySelectorAll`, and `MutationObserver`. It does not provide CSSOM, layout, rendering, HTML parsing, or a server-side DOM.

## Explicit installation

```js
import {
  realDOMSupport,
  installRealDOM,
  destroyRealDOM
} from 'crossjs/web/dom-realtime';

if (realDOMSupport(window).available) {
  const { realdom, destroy } = await installRealDOM(window);

  const disconnectable = realdom.realtime(document.body).query(
    'button[data-action]',
    record => {
      for (const button of record.entrants) {
        console.log('Added button:', button);
      }
      for (const button of record.exits) {
        console.log('Removed button:', button);
      }
    },
    { live: true, subtree: true }
  );

  // Later: stop this particular observer.
  disconnectable.disconnect();

  // Or destroy RealDOM's scheduler and all live query helpers created
  // through its querySelector/querySelectorAll convenience methods.
  destroy();
}
```

The CommonJS subpath is also available; it resolves to the same asynchronous ESM bridge.

## Attribute observation

```js
const attributes = realdom.realtime(document.body, 'attr');
const disconnectable = attributes.get(
  'aria-expanded',
  record => console.log(record.target, record.value),
  { live: true, subtree: true, newValue: true }
);

// Stop observing when the feature or component is removed.
disconnectable.disconnect();
```

## Scheduling

RealDOM's scheduler batches DOM reads before writes. CrossJS changed the upstream scheduler from a perpetual animation-frame loop to demand-driven scheduling: it requests a frame only while callbacks are queued, batches reads and writes in the same frame where possible, and exposes a destroy operation.

```js
realdom.schedule('read', () => {
  const height = document.body.getBoundingClientRect().height;
  realdom.schedule('write', () => {
    document.body.dataset.measuredHeight = String(height);
  });
});
```

## Safety and lifecycle

- Importing `crossjs/web/dom-realtime` does not load RealDOM, initialize a namespace, or patch the host.
- `installRealDOM(window)` is explicit and idempotent.
- Upstream prototype polyfills are disabled by default. Set `polyfills: true` only when you explicitly want RealDOM's `CSS.escape`, `Node.isConnected`, and `Element.matches` fallbacks.
- Query-selector prototype interception is a separate opt-in (`polyfillQuerySelectors: true`) and is not recommended for ordinary use.
- Use each returned disconnectable to stop direct `realtime().observe()` / `realtime().query()` subscriptions. `destroy()` also stops the scheduler and live-query convenience helpers.
- The RealDOM, Observer, and Util dependency closure is internalized under `vendor/node_modules/@webqit/`; no consumer-installed package is required. All three upstream packages retain their MIT license notices.

See [Compatibility](./COMPATIBILITY.md) and [Third-party acknowledgements](./THIRD_PARTY.md) for the support boundary and provenance.
