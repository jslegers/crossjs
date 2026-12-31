# Node.js component guide

The `node` component exposes Node.js APIs and Node-specific compatibility adapters. It is intentionally separate from the browser-facing `web` component and the platform-independent `util` component.

## Install and import

```sh
npm install crossjs
```

Use focused Node subpaths:

```js
import Buffer from 'crossjs/node/buffer';
import EventEmitter from 'crossjs/node/events';
import path from 'crossjs/node/path';

const payload = Buffer.from('cross-platform', 'utf8');
const events = new EventEmitter();

events.once('ready', value => console.log(value, payload.length));
events.emit('ready', path.join('/srv', 'app', 'data.json'));
```

For CommonJS, use `require('crossjs/node/buffer')` and the corresponding subpath. Consult the package export map for the exact module conditions and type declarations.

## Choosing an adapter

- Prefer native Node.js behavior when running in Node; passthrough modules preserve the host API.
- Use CrossJS-owned adapters where the component documents a portable or compatibility implementation, such as Buffer, EventEmitter, path, querystring and the VirtualFS-backed filesystem adapter.
- Treat browser and worker variants as explicit compatibility surfaces, not as full operating-system emulation.
- Do not assume that network sockets, process control, child processes, terminal behavior or other privileged facilities can be reproduced in a browser.

## Shared data and compute integration

The Node component provides host-specific adapters and native passthroughs; it is not a separate numerical or ML data stack. Reusable dtypes, storage, arrays, tables, numerical algorithms and backend-neutral compute contracts belong in `crossjs/util`. Node-specific native modules, worker integration and optional native compute providers belong behind explicit Node entry points.

Do not assume that access to Node native memory or a native package makes an operation zero-copy. Document buffer ownership, lifetime, synchronization and conversions when crossing between JavaScript typed arrays, native memory, WebAssembly memory or GPU resources. Optional providers must not become requirements for importing the portable utility baseline. See the [compute architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and [performance strategy](../../../docs/PERFORMANCE.md).

## Virtual filesystem adapter

The `node/fs` adapter operates on a supplied `VirtualFS` instance. It exposes only operations supported by that backend; it is not a wrapper around the host machine's filesystem.

```js
import { VirtualFS } from 'crossjs/util/runtime';
import { createFsAdapter } from 'crossjs/node/fs';

const vfs = new VirtualFS();
const fs = createFsAdapter(vfs);

await fs.promises.writeFile('/notes.txt', 'hello');
console.log(await fs.promises.readFile('/notes.txt', 'utf8'));
```

Review the VirtualFS contract before using descriptors, metadata, watchers or snapshots. Simulated permissions and ownership are metadata, not host operating-system security boundaries.

## Runnable example

```sh
node src/node/examples/02-node-apis.mjs
```

The sample covers Buffer encodings, EventEmitter, path operations and query-string parsing. See [source](../examples/02-node-apis.mjs) and the [example index](../examples/README.md).

## Runtime and support boundaries

- Node.js 18 or newer is the package's declared minimum runtime.
- Native passthrough modules require the corresponding host Node API.
- Some APIs deliberately report unavailable operations in browser and worker environments.
- Browser-specific alternatives use explicitly named `*-browser` modules and package conditions.
- Compatibility subsets are not claims of complete Node.js parity.

## Contribution workflow

- Keep Node-only dependencies and imports inside `src/node` or an explicitly Node-only subpath.
- Preserve host behavior for passthrough modules.
- Add tests for both supported Node behavior and explicit unsupported-runtime behavior.
- Keep CommonJS/ESM parity and package export/type declarations aligned.
- Update the guide and runnable examples when user-visible behavior changes.

## Reference

- [API reference](./API.md)
- [Examples](../examples/README.md)
- [Node compatibility notes](../../../docs/NODE-COMPATIBILITY.md)
- [Source layout](../../../docs/SOURCE-LAYOUT.md)
