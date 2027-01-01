# CrossJS library boundary contracts

## Status

**Proposed contract specification.** This document defines the Level 0 (library and component-boundary) contract. It records intended ownership and dependency rules; it is not evidence that every listed capability is implemented or standards-conformant.

This document is the top-level boundary specification. The [contract design procedure](CONTRACT-DESIGN-PROCEDURE.md) defines how lower-level contracts are discovered and verified. Detailed data/memory/compute semantics remain owned by the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and its domain specifications. Geospatial semantics remain subject to the [geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md).

## 1. Library-level promise

CrossJS is a cross-platform JavaScript compatibility and utility library with four components:

1. ECMAScript standards.
2. Node.js standards.
3. Web-platform standards.
4. Cross-platform utilities.

At the library boundary, CrossJS makes these architectural promises:

- **Native-first:** when a host provides a suitable native implementation, compatibility layers should prefer it rather than unnecessarily replacing it.
- **Selective compatibility:** polyfills and shims provide explicitly scoped compatibility behavior; they do not imply complete implementation of an entire standard.
- **Explicit installation:** compatibility installation is deliberate and scoped. Importing ordinary modules must not unexpectedly patch global objects or host prototypes.
- **Portable shared utilities:** shared utility code must not accidentally depend on browser-only or Node-only globals. Host-specific behavior belongs behind explicit host adapters or entry points.
- **Consistent module surfaces:** where both CommonJS and ESM are advertised, their intended public capabilities and semantics must be aligned, with documented exceptions where runtime constraints require differences.
- **Evidence-based claims:** a feature name, declaration or adapter does not establish compatibility. Claims are limited to the exact API surface, runtime conditions and behaviors verified by the repository's tests and conformance evidence.
- **Composable boundaries:** shared semantics have one canonical owner. Adapters translate between boundaries; they do not create competing data, memory, error or lifecycle models.

These promises apply to the extent a capability is advertised as supported. They do not promise that every API exists in every runtime, that every standard is fully implemented, or that all external ecosystems are interchangeable.

## 2. Component contracts

### 2.1 ECMAScript standards component

**Owns**
- CrossJS access to ECMAScript language and built-in APIs that require compatibility support.
- Native feature detection and selection of native implementations where suitable.
- Focused polyfills/fallbacks for explicitly inventoried ECMAScript features.
- Explicit installer entry points and their patch scope.
- Compatibility metadata identifying supported features, relevant specification/version references and known differences.

**Must guarantee**
- A native implementation is not replaced without a documented reason.
- Importing a normal feature module does not mutate global built-ins.
- Any global mutation is reachable only through an explicitly documented installation path, with predictable scope and repeatable behavior.
- A fallback implements the documented subset and does not claim complete ECMAScript conformance unless the relevant conformance evidence supports that claim.
- Feature detection distinguishes availability from correctness where a native implementation may be present but unsuitable.
- Errors, coercion and observable semantics follow the targeted ECMAScript behavior within the declared supported subset.

**Does not own**
- Node-specific APIs, browser host APIs or general-purpose cross-platform utility semantics.
- A second independent definition of data storage or compute semantics used by cross-platform utilities.
- Host capabilities merely because they are reachable from JavaScript.

**Boundary dependencies**
- May use the host's ECMAScript primitives.
- Must not require Node built-ins or DOM/Web APIs for its shared language-level fallback code.
- May be consumed by Node, Web and utility components, but must not import those higher-level components.

### 2.2 Node.js standards component

**Owns**
- CrossJS compatibility access to Node.js APIs and runtime modules.
- Native Node API passthrough when the running Node version provides the required behavior.
- Fallbacks and compatibility shims for explicitly supported Node APIs and version gaps.
- Node-specific resource boundaries such as filesystem handles, process state, streams, sockets, child processes, crypto providers and worker facilities.
- Node-version support metadata and Node-specific conformance evidence.

**Must guarantee**
- Native Node behavior is preferred when available and suitable.
- Node-only dependencies remain isolated from browser-reachable shared modules.
- Importing a normal Node compatibility module does not perform unexpected process-wide mutation or resource acquisition.
- Any global/process patching or installer behavior is explicit, scoped and documented.
- Unsupported Node versions or unavailable host capabilities fail clearly rather than silently pretending to provide native equivalence.
- Fallback differences and unsupported options are recorded against the relevant Node API/version surface.

**Does not own**
- ECMAScript language semantics that belong to the ECMAScript component.
- Browser host APIs.
- Cross-platform data abstractions or numerical algorithms that belong to shared utilities.
- A guarantee that browser implementations can reproduce Node's privileged host resources.

**Boundary dependencies**
- May depend on the ECMAScript component and Node host APIs.
- May expose Node-specific providers to cross-platform utilities through explicit adapters.
- Must not become a dependency of browser-safe utility entry points.

### 2.3 Web-platform standards component

**Owns**
- CrossJS compatibility access to Web-platform APIs and browser host interfaces.
- Native browser API passthrough when the required capability is present and suitable.
- Explicit polyfills/fallbacks for supported Web-platform features.
- Browser-specific resource and lifecycle boundaries such as DOM objects, streams, fetch, workers, storage, graphics contexts and device APIs.
- Browser support metadata and real-browser conformance evidence.

**Must guarantee**
- Native Web APIs are preferred when available and suitable.
- Browser globals are not accessed eagerly by shared modules in a way that makes Node imports fail.
- Polyfills and installers are explicit and scoped; normal imports do not unexpectedly mutate global objects.
- Capability detection is based on the actual required feature, not only a coarse browser-name/version assumption.
- Unsupported permissions, secure-context requirements, user-gesture requirements and device capabilities are surfaced rather than hidden.
- A polyfill claims only the behavior it implements and tests.

**Does not own**
- ECMAScript language semantics.
- Node host resources.
- Cross-platform utility algorithms or canonical data/memory semantics.
- A promise that a browser polyfill can emulate privileged native capabilities unavailable to the page.

**Boundary dependencies**
- May depend on the ECMAScript component and Web host APIs.
- May expose browser-specific providers to cross-platform utilities through explicit adapters.
- Must not become a dependency of Node-safe shared utility entry points unless the dependency is optional and lazily isolated.

### 2.4 Cross-platform utilities component

**Owns**
- Reusable algorithms, data structures, I/O abstractions, numerical and scientific computing, machine-learning interoperability, geometry, geospatial primitives and visualization helpers.
- Canonical CrossJS-owned semantics for abstractions introduced by this component.
- Shared logic that can operate across supported hosts, with explicit provider adapters for host-specific capabilities.
- Interoperability mappings to external ecosystems without requiring those ecosystems to become core dependencies.

**Must guarantee**
- Portable core modules avoid unguarded host-specific globals and imports.
- The same logical operation has one canonical CrossJS semantic contract independent of which eligible provider executes it.
- Runtime/provider selection may affect performance, precision within declared tolerances, availability or explicit capability limits; it must not silently redefine the operation's logical meaning.
- Ownership, mutation, copy/view, transfer, synchronization and resource lifetime are explicit at every relevant boundary.
- Adapters document semantic differences and conversions, including whether they are lossless, lossy, rejected or materializing.
- External compatibility claims are bounded to enumerated APIs and tested behaviors.

**Does not own**
- Reimplementations of ECMAScript, Node or Web platform APIs merely to duplicate their host responsibility.
- Unconditional installation of global compatibility patches.
- Vendor/framework object lifecycles as canonical CrossJS semantics.
- A universal zero-copy guarantee across incompatible memory domains or host runtimes.

**Boundary dependencies**
- May depend on the ECMAScript component and optional Node/Web provider adapters.
- Shared utility algorithms must remain usable without optional providers where a reference implementation exists.
- Vendor-specific SDKs and runtimes remain optional adapters, not architectural authorities for the shared core.

## 3. Cross-component dependency rules

The intended dependency direction is:

    Public package / documented API
                      |
    +-----------------+-----------------+
    |                 |                 |
    ECMAScript       Node.js       Web-platform
    standards        standards      standards
    |                 |                 |
    +-----------------+-----------------+
                      |
            Cross-platform utilities
                      |
          optional host/provider adapters

This is a responsibility diagram, not a requirement that every module import every component. Actual module dependencies must be narrower and follow these rules:

1. **ECMAScript is foundational.** Node, Web and utility code may rely on ECMAScript semantics; ECMAScript compatibility code must not depend on Node, Web or utility modules.
2. **Node and Web are sibling host components.** Neither may depend on the other. Shared code must not import either host component unconditionally.
3. **Utilities consume capabilities; they do not own the hosts.** Utility code may use an explicit host adapter or provider, but the portable core must not assume that provider exists.
4. **Adapters point inward.** External frameworks, SDKs and runtime providers adapt to CrossJS-owned contracts. The canonical core must not require a vendor SDK to define its own semantics.
5. **No reverse semantic ownership.** A host adapter may expose host-specific objects and behavior, but it must not silently redefine a shared utility abstraction.
6. **No circular component dependencies.** Shared behavior belongs in the lowest appropriate owner or a narrowly scoped shared primitive, not in a cycle between components.
7. **Conditional capability is explicit.** If an operation requires a host capability, its availability and failure behavior must be discoverable without triggering unexpected side effects.

The package export map may expose a capability through multiple entry points, but the implementation must still have one semantic owner.

## 4. Cross-component invariants

The following are library-level invariants. More detailed contracts refine them but must not contradict them.

| Invariant | Owner | Consequence |
|---|---|---|
| Ordinary imports do not unexpectedly mutate globals | Each component; installer contract refines it | Global patching is opt-in and testable |
| Native host behavior is preferred when suitable | ECMAScript, Node and Web components | Fallback selection is explicit and evidence-backed |
| Shared modules do not assume one host | Cross-platform utilities | Host-specific providers are isolated |
| One canonical meaning per CrossJS abstraction | Owning utility/domain contract | Adapters translate; they do not redefine |
| Compatibility scope is enumerated | Owning component/adapter | No blanket standards/ecosystem parity claim |
| Public module formats describe real runtime behavior | Package/runtime contract | CJS/ESM declarations and tests match exports |
| Resource ownership and lifecycle are explicit | Owning resource/storage contract | No implied ownership of borrowed host resources |
| Unsupported capability is observable | Owning API/provider | No silent no-op or undocumented fallback |

## 5. Compatibility claim vocabulary

Use these terms consistently in documentation and registries:

- **Native passthrough:** CrossJS exposes or delegates to a host implementation without claiming to replace its semantics. CrossJS may still normalize the entry-point shape; any normalization must be documented.
- **Native-first with fallback:** CrossJS uses a suitable native implementation when present and a documented fallback otherwise. The fallback's supported subset and differences are explicit.
- **CrossJS-native:** CrossJS defines and owns the abstraction or algorithm. Similarity to an upstream API is not a parity claim.
- **Adapter:** CrossJS translates between a CrossJS-owned contract and an external system. Translation rules, losses, resource ownership and version scope are documented.
- **Polyfill:** A fallback for a specified standard feature and version/subset. It must not be used as a synonym for any helper with a familiar API name.
- **Experimental:** API or semantics may change; consumers must not infer a stable compatibility promise.
- **Unsupported:** The capability is not provided in the stated runtime/configuration. Unsupported must be distinguishable from a successful empty result.

Avoid the unqualified labels "compatible", "complete", "native" and "zero-copy". State the exact target, subset, conditions and evidence instead.

## 6. Cross-component change review

Any change that crosses a component boundary must answer:

1. Which component owns the public promise?
2. Which component owns the semantic invariant?
3. Which lower-level contracts does it rely on?
4. Is this native passthrough, fallback, CrossJS-native behavior or an adapter?
5. Does it add a reverse dependency, optional dependency or host assumption?
6. What happens when the host/provider is absent or only partially capable?
7. Are import side effects, resource acquisition and global mutation unchanged?
8. Which runtime, module-format and interoperability tests prove the behavior?
9. Are compatibility metadata, declarations, export maps and docs updated consistently?

A change is not accepted merely because its public function exists or its declaration compiles. The relevant runtime behavior and boundary conditions must be verified.

## 7. Deliberately unresolved lower-level decisions

This Level 0 specification does not decide the following; those belong to lower-level contracts and should be reconciled with the bottom-up contract pass:

- Exact dtype identifiers, promotion/casting and overflow semantics.
- Distinction and operation-specific handling of null, missing, NaN and invalid values.
- Storage ownership modes, readonly enforcement, exposed backing memory and lifetime.
- Shape, strides, offsets, views, advanced indexing and broadcasting.
- Operation-level mutation, errors, determinism and numerical tolerances.
- Provider capability schemas, backend selection, transfer and synchronization.
- Geometry precision models, CRS axis/unit conventions and vendor object lifecycle.

The top-down contract constrains these decisions only at the architectural boundary: each must have one owner, be explicit, be composable, and be verifiable. The exact semantics must come from source-backed lower-level specifications.

## 8. Acceptance criteria for this contract

Level 0 is ready for joint review when:
- The four components have explicit ownership and non-goals.
- Dependency direction and host-isolation rules are clear.
- Native passthrough, fallback, CrossJS-native and adapter claims are distinguishable.
- Cross-component invariants have one semantic owner.
- Lower-level semantics are referenced, not duplicated.
- The bottom-up pass confirms that its proposed storage/runtime boundaries can satisfy these library-level rules without reverse dependencies or contradictory promises.

**Status remains proposed until the bottom-up boundary review and repository dependency audit confirm the rules against actual source and package exports.**
