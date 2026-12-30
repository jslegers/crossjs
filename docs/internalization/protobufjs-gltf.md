# ProtobufJS and Cesium glTF internalization

This document records the upstream compatibility baselines and the intended CrossJS integration boundary. It is an implementation checklist, not a claim that either package has already been internalized.

## Compatibility contract

CrossJS must preserve the public API and externally observable behavior of the upstream packages. Internal code may be reorganized, rewritten, optimized, or reduced, provided compatibility tests demonstrate equivalent behavior. Bug fixes must not silently change established observable behavior; potentially breaking corrections require an explicit compatibility decision.

No upstream JavaScript package may remain a required runtime dependency. `vendor/node_modules` is staging only; the published release must contain an empty `vendor/` directory.

## ProtobufJS

- Package: `protobufjs`
- Requested range: `^8.8.0`
- Selected source baseline: `8.8.1` (satisfies the requested range)
- Upstream repository: https://github.com/protobufjs/protobuf.js
- Upstream source commit: `798b4c942cca81a7ae0a2694f28ecd2985d386c9`
- License: BSD-3-Clause
- Direct upstream runtime dependency: `long ^5.3.2`; this dependency must also be internalized or replaced by a compatible CrossJS-owned implementation.

### Entry points to preserve

- `protobufjs` (full build)
- `protobufjs/light` (reflection and binary runtime without the .proto parser)
- `protobufjs/minimal` (binary runtime and RPC primitives)
- `protobufjs/ext/descriptor`
- `protobufjs/ext/protojson`
- `protobufjs/ext/textformat`
- `protobufjs/ext/debug`

The debug extension is also present in the upstream source tree and must be reviewed for inclusion in the compatibility surface.

### Full-build runtime API

The full build is composed of the minimal and light APIs plus:

- `build`, `tokenize`, `parse`, `common`
- `load`, `loadSync`
- `encoder`, `decoder`, `verifier`, `converter`
- Reflection: `ReflectionObject`, `Namespace`, `Root`, `Enum`, `Type`, `Field`, `OneOf`, `MapField`, `Service`, `Method`
- Runtime: `Message`, `wrappers`, `types`, `util`
- Binary I/O: `Writer`, `BufferWriter`, `Reader`, `BufferReader`
- Minimal runtime namespaces: `rpc`, `roots`, `configure`

The upstream TypeScript declarations are the authoritative detailed contract for overloads, classes, interfaces, utility properties, and generated-code compatibility. All three entry-point declaration surfaces and the extension declarations must be retained or faithfully re-expressed.

## Cesium glTF

- Package: `@cesium/gltf`
- Requested version: `^0.2.1`
- Selected package baseline: `0.2.1`
- Upstream repository: https://github.com/CesiumGS/cesium
- Upstream source commit: `11c2f951814fc4e01257bfce2e5b2bbbb5e96164`
- License: Apache-2.0
- Direct upstream runtime dependency: `@cesium/core ^0.1.3`

The package is deliberately independent of Cesium rendering and resource loading. CrossJS should internalize the glTF package's complete published runtime and type surface, not the Cesium rendering engine. Only the small set of core primitives actually used by glTF should be adapted into CrossJS-owned helpers.

### Published runtime exports

- `addDefaults`
- `addPipelineExtras`
- `constructBoundingVolumeJson`
- `forEachBuffer`
- `getAccessorByteStride`
- `getComponentReader`
- `getNodeTransform`
- `numberOfComponentsForType`
- `parseGlb`
- `removePipelineExtras`
- `updateVersion`
- `usesExtension`

The published type surface additionally re-exports the generated glTF 1.0, 2.0, and 2.1 schema types and the public ComponentReader and ForEachElementHandler types. The complete generated schema type tree is part of the compatibility target.

### Cesium glTF source baseline

- Selected package baseline: `@cesium/gltf` 0.2.1
- Upstream repository: https://github.com/CesiumGS/cesium
- Upstream source commit: `11c2f951814fc4e01257bfce2e5b2bbbb5e96164`
- License: Apache-2.0
- Internalized source: all 12 published runtime exports, their transitive JavaScript implementation, generated glTF 1.0/2.0/2.1 schema source types, and public type helpers.
- `@cesium/core` is not retained as a runtime dependency. Only the primitives required by the glTF implementation are implemented in `src/util/io/gltf/core.js`.

### Integration boundary

- glTF runtime and schema types belong under `crossjs/util/io`.
- ProtobufJS belongs under `crossjs/util`.
- Both receive stable ESM and CommonJS entry points and explicit package export-map entries.
- The CrossJS aggregate should expose a namespace rather than flattening every upstream export into the existing utility namespace (which would create collisions).
- Internal imports must resolve only to CrossJS-owned modules or platform built-ins; no package-name runtime imports may remain.

## Compatibility validation

Each internalization must include:

1. Export-shape tests for every supported entry point.
2. TypeScript declaration compatibility tests.
3. Differential tests against the selected upstream baseline for representative inputs and edge cases.
4. Binary interoperability tests, including round trips and cross-implementation fixtures.
5. Browser and Node tests for their respective supported behaviors.
6. Dependency-boundary checks proving that the release has no required JavaScript runtime dependencies and no staged `vendor/node_modules` content.

The package baselines above are pinned deliberately. Updating an upstream baseline is a separate compatibility review, not an incidental implementation change.
