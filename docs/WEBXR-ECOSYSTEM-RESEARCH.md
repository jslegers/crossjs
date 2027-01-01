# WebXR and 3D Ecosystem Research

**Status:** Research handoff; no runtime implementation has been made from this investigation.  
**Repository:** CrossJS  
**Branch:** `docs/webxr-ecosystem-research`  
**Purpose:** Preserve findings and implementation direction so work can resume after the repository migration.

## 1. Executive summary

CrossJS is a native-first, compatibility and interoperability library. Its existing WebGL/WebGPU integration points do not make it a 3D engine, and its documented limitations currently list WebXR as unsupported. The ecosystem research suggests that CrossJS should not become a Babylon.js, Three.js or A-Frame clone. Instead, it should define small, engine-neutral contracts for browser XR capabilities and provide optional adapters to existing rendering ecosystems.

The most valuable first milestone is **native WebXR session and capability integration**, followed by a deliberately scoped **WebXR Layers abstraction**. Keep layers optional: browser/device support is uneven, and session support does not imply layer support.

## 2. Current CrossJS baseline

Repository documentation reviewed:

- `FEATURES.md`: WebGL and WebGPU integration are documented; WebXR is not listed as implemented.
- `docs/LIMITATIONS.md`: GPU integration points do not imply a complete rendering engine; WebXR remains outside the current supported surface.
- `README.md`: CrossJS is native-first, side-effect-free on import, modular, and compatibility/interoperability focused. External ecosystems are intended to be optional targets, not mandatory core dependencies.

A repository search for `WebXR`, `XRSession`, `navigator.xr`, `XRWebGLBinding`, `immersive-vr` and Three.js renderer integration did not identify an existing WebXR implementation. Re-check after migration because branch state and generated indexes may change.

**Boundary to preserve:** CrossJS may expose browser APIs and compatibility contracts, but should not imply that it owns a complete scene graph, renderer, physics engine, asset pipeline or XR runtime.

## 3. Findings from reference ecosystems

### 3.1 Babylon.js

Repository: https://github.com/BabylonJS/Babylon.js  
License: Apache-2.0 (verify the exact license of any individual package or copied code before reuse).

Useful patterns and components:

- `WebXRFeaturesManager`: feature registration and lifecycle coordination.
- `WebXRLayers`: dedicated WebXR Layers feature integration.
- WebXR input, hand tracking, hit testing, anchors and plane detection: examples of separable XR capabilities.
- Layer wrappers, graphics bindings and render-target providers: useful separation between native XR layer objects and engine render targets.
- GUI, loaders, materials, serializers and inspector: evidence of the wider tooling and ecosystem needed by a full engine.

Source entry points to revisit:

- https://github.com/BabylonJS/Babylon.js/blob/master/packages/dev/core/src/XR/features/WebXRLayers.pure.ts
- https://github.com/BabylonJS/Babylon.js/blob/master/packages/dev/core/src/XR/webXRGraphicsBinding.ts
- https://github.com/BabylonJS/Babylon.js/blob/master/packages/dev/core/src/XR/webXRLayerWrapper.ts

Babylon is a useful reference for capability lifecycle and fallback design. Its abstractions are engine-specific; do not copy them wholesale into CrossJS. In particular, Babylon's mesh/render-target fallback is an engine rendering strategy, not a generic WebXR platform polyfill.

Related projects worth revisiting:

- Babylon Native: https://github.com/BabylonJS/BabylonNative
- Spector.js: https://github.com/BabylonJS/Spector.js
- Babylon Editor: https://github.com/BabylonJS/Editor

### 3.2 A-Frame

Repository: https://github.com/aframevr/aframe  
License: MIT (verify subproject licenses independently).

A-Frame is a declarative entity-component framework built on Three.js. Its most reusable architectural ideas are:

- Component registration, schemas and lifecycle hooks.
- Small composable capabilities attached to entities.
- Controller/hand interaction, raycasting, animation and spatial audio as separable components.
- Inspector tooling and an approachable authoring layer.

Its WebXR layer component is a concrete implementation reference:

- https://github.com/aframevr/aframe/blob/master/src/components/layer.js
- https://github.com/aframevr/aframe/blob/master/src/systems/webxr.js
- https://github.com/aframevr/aframe/blob/master/docs/components/layer.md

The implementation uses Three.js renderer integration and its XR binding. It is not a renderer-independent API that CrossJS can directly adopt.

The historical A-Frame registry is discontinued; treat it as a historical catalogue, not a current package discovery service. The community Super Hands component is a separate project: https://github.com/c-frame/aframe-super-hands-component.

### 3.3 Three.js (mrdoob)

The relevant project under the supplied account is https://github.com/mrdoob/three.js (MIT). The GitHub account is an individual account, not an organization.

Three.js provides useful examples of the boundary between native WebXR and a renderer:

- WebXR Layers example: https://github.com/mrdoob/three.js/blob/dev/examples/webxr_vr_layers.html
- WebGPU native layers example: https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_xr_native_layers.html
- XR manager implementation: https://github.com/mrdoob/three.js/blob/dev/src/renderers/common/XRManager.js

The inspected XR manager includes higher-level `createQuadLayer()` and `createCylinderLayer()` methods, XR render-target management, native layer creation and render-state updates. This corrects an earlier broad assumption that Three.js core had no layer integration: it does have renderer-level integration on the development branch examined. Confirm the exact API against the release/version CrossJS intends to support before depending on it.

Three.js addons also offer useful integration patterns for XR buttons, controller/hand models, interaction groups, HTML meshes, plane detection and asset loading. These remain Three.js-specific facilities rather than CrossJS core contracts.

## 4. WebXR Layers: technical model and caveats

WebXR Layers are compositor-managed composition layers, distinct from drawing every element into the primary projection layer. They can be useful for UI panels, video, text and other content that benefits from a dedicated layer.

A typical native flow is:

1. Check that `navigator.xr` exists and that the desired session mode is supported.
2. Request a session with the relevant optional or required feature descriptor (for example, `layers`).
3. Create the appropriate graphics or media binding for the session.
4. Create composition layers using supported binding factory methods.
5. Set the session render state with the projection layer and additional composition layers.
6. Render/update layer content and dispose of resources in step with session and graphics-resource lifetimes.

Important distinctions:

- `isSessionSupported()` indicates session-mode support; it does **not** prove WebXR Layers support.
- Feature negotiation is separate from factory-method availability. Check both the session's negotiated features and the actual binding methods needed.
- WebGL and WebGPU paths have different binding and resource semantics. Do not model GPU resources as ordinary synchronously readable typed arrays.
- Layer types and options differ; quad, cylinder, equirect and cube layers should not be assumed universally available.
- Session end, context/device loss and failed layer creation require cleanup and fallback behavior.
- Do not silently claim native layers are in use when falling back to ordinary scene geometry.

The Layers API and related interfaces remain limited/experimental across browser implementations. Treat support as runtime capability, not a compile-time guarantee. Consult current compatibility data and normative specifications before implementation:

- WebXR Layers specification: https://immersive-web.github.io/layers/
- MDN `XRWebGLBinding`: https://developer.mozilla.org/en-US/docs/Web/API/XRWebGLBinding
- MDN `XRQuadLayer`: https://developer.mozilla.org/en-US/docs/Web/API/XRQuadLayer
- MDN `createQuadLayer()`: https://developer.mozilla.org/en-US/docs/Web/API/XRWebGLBinding/createQuadLayer

### WebXR Polyfill assessment

https://github.com/immersive-web/webxr-polyfill is a legacy compatibility shim, historically bridging older WebVR/Cardboard environments to an earlier WebXR surface. The reviewed documentation does not establish support for modern WebXR Layers interfaces such as `XRWebGLBinding`, `XRCompositionLayer`, `XRQuadLayer` or `updateRenderState({ layers })`.

Do not treat it as a WebXR Layers polyfill or make it a core dependency. Reassess its maintenance and compatibility status if a legacy fallback is ever explicitly required.

## 5. Recommended CrossJS architecture

Keep the platform contract separate from renderer integration.

### Layer A — Native WebXR platform adapter

A focused module can expose:

- Runtime detection and capability reporting.
- Session-mode support checks.
- Session creation and lifecycle helpers.
- Explicit feature negotiation.
- Input source and event access where supported.
- Safe, feature-specific access to bindings and native layer factories.

It should wrap native browser behavior rather than reimplement a browser XR runtime.

### Layer B — Engine-neutral XR contracts

Define minimal contracts only where CrossJS can provide stable cross-engine value:

- Session lifecycle and capability descriptors.
- Composition-layer descriptions and supported layer kinds.
- Layer ownership, update and disposal semantics.
- Explicit renderer/backend capability negotiation.
- Clear distinction between native composition layers and renderer-drawn fallback content.

Avoid exposing Babylon or Three.js classes in the core contract. Avoid promising that every backend can implement every layer type.

### Layer C — Optional ecosystem adapters

Potential optional integrations:

- Three.js adapter: map CrossJS contracts to the renderer's XR manager and supported release API.
- Babylon.js adapter: map to Babylon's XR feature manager, graphics bindings, wrappers and render targets.
- A-Frame adapter: integration through its component/system lifecycle, rather than coupling CrossJS core to A-Frame entities.

Adapters should be separate packages or optional subpaths with peer dependencies. Core imports must not eagerly load these ecosystems.

### Layer D — Higher-level capabilities (later)

Only after the native session and layer foundations are proven, consider optional contracts/adapters for hands, hit tests, anchors, planes, depth sensing, interaction, spatial UI, audio and physics. These are separate capabilities with their own support and lifecycle requirements.

## 6. Suggested package/module boundaries

Names are provisional; align them with the current source layout and export conventions after migration.

- `crossjs/web/webxr`: native WebXR detection/session primitives.
- `crossjs/web/webxr/layers`: optional native layer helpers and capability checks.
- Optional adapter packages/subpaths for Three.js, Babylon.js and A-Frame.

Do not create a new top-level component directory if that conflicts with the repository's four-component structure (`es`, `node`, `web`, `util`). WebXR belongs under the existing Web component. Keep engine adapters optional and isolated.

## 7. Implementation sequence after migration

1. **Re-baseline the repository.** Confirm the migrated default branch, package version, source layout, generated export registries, test conventions and current WebGL/WebGPU modules. Check whether any XR work landed during migration.
2. **Write a capability matrix.** Separate API presence, session feature negotiation, binding support, layer factory support and actual device/browser test evidence. Record browser/version/device and date.
3. **Implement minimal native session support.** Detection, mode support, explicit session request options, session lifecycle and cleanup. No engine dependency.
4. **Add native Layers capability detection.** Feature negotiation plus binding/factory checks; expose precise capability results rather than a single boolean.
5. **Implement one narrow layer path.** Start with a quad layer on one validated backend (likely WebGL where a test device is available). Keep the API honest about backend scope.
6. **Test fallback and failure cases.** Unsupported API, denied feature, failed factory, session end, context loss and cleanup. Ensure fallback is explicit and observable.
7. **Build one adapter proof.** Prefer Three.js or Babylon.js, not both initially. Verify the currently supported release API and isolate peer dependencies.
8. **Document support and limitations.** Update `FEATURES.md`, `docs/LIMITATIONS.md`, Web API docs, examples and export metadata only when tests support the claims.
9. **Add hardware/browser validation.** Unit tests with mocked interfaces are useful but do not prove compositor behavior. Record real-device results separately.
10. **Expand only from demonstrated demand.** Add other layer kinds and XR capabilities incrementally.

## 8. Acceptance criteria for a first useful milestone

- No mandatory dependency on Babylon.js, Three.js or A-Frame.
- Importing the module has no global side effects and does not request an XR session.
- Missing `navigator.xr` is handled predictably.
- Session support and Layers support are reported separately.
- Optional/required feature negotiation is explicit.
- Layer factory and backend support are checked before use.
- Session end and failure paths clean up owned resources.
- Fallback rendering is clearly identified as a fallback, not native composition-layer support.
- CJS/ESM exports and declarations follow CrossJS conventions.
- Tests cover capability detection, lifecycle and failure paths.
- Documentation distinguishes mocked tests from real-device validation.

## 9. Open questions to resolve after migration

- Which browser/device combinations are the initial support targets?
- Is WebXR session support itself in scope for the first release, or only an adapter over an already-created session?
- Should CrossJS own layer lifecycle, or should it expose a thin binding/factory helper and leave lifecycle to the renderer?
- Which backend is the first implementation target: WebGL, WebGPU, or both?
- Which Three.js/Babylon.js release versions are supported by the optional adapter?
- Is an engine-neutral component/entity system actually desired? If so, that is a much broader product decision and should not be smuggled into the WebXR milestone.

## 10. Source and license notes

The upstream links above are research references, not permission to copy implementation code. Before adapting code, inspect the exact file's license, copyright notices, version/commit and transitive dependencies. The main repositories are generally MIT (Three.js, A-Frame) and Apache-2.0 (Babylon.js), but individual packages, examples, assets and vendored files may have additional terms. Prefer learning from API shape and lifecycle patterns over copying source.

## 11. Handoff checklist

When migration is complete:

- [ ] Read this document alongside `README.md`, `FEATURES.md` and `docs/LIMITATIONS.md`.
- [ ] Re-run repository searches for WebXR symbols and inspect the current WebGL/WebGPU modules.
- [ ] Confirm package export, test, lint, type and generated-documentation workflows.
- [ ] Update this document with migration-era changes and a dated browser/device capability matrix.
- [ ] Agree the first milestone and target backend before changing public APIs.
- [ ] Implement on a feature branch; do not mark WebXR or Layers as supported until evidence exists.

**Bottom line:** use Babylon.js for mature XR feature/lifecycle patterns, Three.js for renderer-level layer management, and A-Frame for composable component architecture. CrossJS should own a small native-first WebXR contract and optional adapters—not a competing 3D engine.
