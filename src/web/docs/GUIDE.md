# Web component guide

The `web` component provides browser and Web-platform APIs, compatibility installers and explicit adapters for environments where a browser primitive is absent. It prefers native browser implementations and keeps Node-specific behavior out of browser entry points.

## Install and import

```sh
npm install crossjs
```

Import focused Web APIs:

```js
import { installMinimalStreams, resolveHttpFetch } from 'crossjs/web';

installMinimalStreams(globalThis, { force: false });

const { fetch, source } = await resolveHttpFetch();
const response = await fetch('/health');
console.log(source, response.status);
```

The Web component also offers an explicit installation/reporting flow:

```js
import { installAll, featureReport } from 'crossjs/web';

const result = installAll(globalThis);
console.log(result.installed);
console.log(featureReport());
```

Installation is opt-in. Review the installer options before using any API that modifies a global object.

## DOM and browser rendering

The minimal DOM implementation is useful for parsing and basic tree operations in non-browser environments:

```js
import { parseHTML } from 'crossjs/web';

const document = parseHTML('<main><h1>CrossJS</h1></main>');
console.log(document.querySelector('h1')?.textContent);
```

It is not a browser rendering engine: layout, CSS, visual rendering and full browser event behavior require a real browser environment.

## Shared data and compute integration

The Web component is the browser-host integration layer for the broader CrossJS data and compute architecture. Reusable dtypes, storage, arrays, tables, numerical algorithms and backend-neutral contracts belong in `crossjs/util`; browser-specific device acquisition and graphics APIs belong here. Use the same utility data structures across runtimes where their contracts permit, but do not assume that a CPU typed-array view is automatically GPU-resident or zero-copy. WebGPU/WebGL resource creation, upload, readback, synchronization and disposal remain explicit host operations.

The presence of a WebGPU or WebGL adapter does not mean every numerical operation has an accelerated implementation. Consult the [compute architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and [performance strategy](../../../docs/PERFORMANCE.md) for backend selection principles and current limitations.

## Optional platform integrations

Some capabilities depend on host support or optional packages/binaries. Examples include WebGPU/Dawn, WebAssembly runtimes, WebRTC and HTTP transports. Use the resolver or installer API documented for that capability, inspect its result and handle an unavailable provider explicitly. Do not assume an optional backend is installed merely because the adapter is exported.

## Runnable examples

```sh
npm run examples:web
```

The maintained scripts cover installation/reporting, Fetch/XHR, minimal DOM, Streams/FormData, WebAssembly/WASI and BroadcastChannel/locks. See [the example index](../examples/README.md) and [source files](../examples/).

## Runtime and support boundaries

- Browser-native APIs are preferred when available.
- Node adapters are isolated and must not leak into browser entry points.
- Minimal implementations are documented subsets, not complete browser engines.
- Optional backends may require a package, binary, secure context or host permission.
- Keep host-specific resources and lifecycle management in Web adapters; do not duplicate shared numerical data models.
- Consult the [compatibility guide](./COMPATIBILITY.md) and [implementation strategy](./STRATEGY.md) before relying on a feature.

## Contribution workflow

- Keep browser-safe modules free of static Node built-in imports.
- Use explicit feature installers and preserve native implementations by default.
- Test both native-present and fallback paths.
- Document optional dependencies, permissions and runtime constraints.
- Update the generated API reference and add runnable examples for meaningful public behavior.

## Reference

- [API reference](./API.md)
- [Examples](../examples/README.md)
- [Compatibility notes](./COMPATIBILITY.md)
- [Implementation strategy](./STRATEGY.md)
- [Architecture](./ARCHITECTURE.md)
