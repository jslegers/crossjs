# Compatibility

This page summarizes the current Web component implementation in this source
tree. It is a practical support guide, not a claim of complete browser-standard
conformance. Check the generated [Web API reference](./API.md), the root
[Web-platform compatibility inventory](../../../docs/WEB-PLATFORM-COMPATIBILITY.md),
and the relevant tests before depending on an edge case.

| Area | Current support | Notes |
|---|---|---|
| DOM traversal | Adapter helpers and minimal DOM utilities | Native browser DOM remains authoritative; minimal DOM is not a rendering engine and does not provide layout or CSSOM. |
| Reactive DOM | Optional RealDOM integration | Requires host DOM primitives such as `Document` and `MutationObserver`; does not implement a layout/CSS engine. |
| Events | CrossJS Event/EventTarget compatibility implementation with native preference | Event listener options and event attributes are supported by the implementation; full DOM tree event propagation is not provided by the standalone shim. |
| Web Storage | Promise adapter and memory fallback | The adapter wraps host Storage where available; the memory implementation is not persistent storage. |
| IndexedDB | Native browser API and opt-in Node adapter | Node storage requires an explicit directory and remains a compatibility subset, not a claim of complete IndexedDB conformance. |
| Cache Storage | Adapter | Requires native Cache Storage support. |
| Fetch / XHR | Native-first resolver and adapters | Native Fetch is preferred; any fallback transport must be explicitly available in the host. |
| Streams | Native-first helpers and limited fallback utilities | Portable helpers do not constitute a complete Streams implementation. |
| Web Crypto | Native adapter | Requires a host `crypto.subtle` implementation; no general software cryptographic engine is implied. |
| URL / URLPattern | Native-first helpers and fallback | The URLPattern fallback is limited; consult API docs and tests for supported matching behavior. |
| WebAssembly | Native compile/instantiate and WASI helpers | Requires host WebAssembly. The WASI context helper is a minimal import object, not a standalone WASI runtime. |
| WebGL | Native browser context and optional Node headless adapter | Browser canvas is preferred. Node headless context support requires the separately installed optional `gl` package and compatible native dependencies. |
| WebGPU | Native browser API and optional Node Dawn integration | Device acquisition is explicit and asynchronous. Node support depends on the packaged platform artifact and compatible GPU driver/runtime. |
| GPU.js | Internalized utility adapter | Optional, lazily loaded compatibility path. GPU.js availability does not imply that arbitrary CrossJS numerical operations have GPU kernels. |
| WebRTC | Browser-native APIs and Node data-channel integration | Node integration is a host-specific subset; it does not provide browser media capture or a complete media stack. |
| Canvas | Host-native implementation and software fallback | Node native Cairo integration requires a successful platform-specific build and its system dependencies. |
| Legacy browsers | Not certified as a universal target | Verify the actual engine, syntax transpilation, APIs and optional dependencies in the intended deployment environment. |
| Browser matrix | Automated browser test infrastructure | See `browser-tests/web/` and the root compatibility reports for the environments actually exercised. |

## Backend and memory boundaries

The Web component owns browser-facing APIs and host integration. Shared
numerical data structures and backend-neutral contracts belong in
`crossjs/util`. WebGPU and WebGL resources remain host-managed device objects:
they are not interchangeable with CPU typed arrays, and transfers or readbacks
must be explicit. A device adapter being present does not prove that a
particular array, tensor, geometry or table operation is accelerated.

WebAssembly helpers expose host WebAssembly functionality; they do not
automatically compile JavaScript algorithms to native code. GPU.js is an
optional compatibility adapter, not the canonical CrossJS compute planner.
Keep device creation opt-in, reuse resources where appropriate, and measure
upload, dispatch, synchronization and readback costs before making performance
claims.

For broader architectural direction and known gaps, see
[compute and interoperability architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md),
[performance strategy](../../../docs/PERFORMANCE.md), and
[project limitations](../../../docs/LIMITATIONS.md).

Reactive DOM remains optional; see [DOM.md](./DOM.md) for installation,
observation and lifecycle details.
