# Ecosystem contract research and six-layer refinement proposal

**Status:** Research proposal; not normative and not a published API.  
**Snapshot:** shared development branch `dev/architecture-audit-quality`, PR #207 head `d49800de9c62b30efbca6d8e9747fc0fa29b645c`.  
**Companion artifacts:** `conformance/ecosystem-contract-architecture-research.json`; `drafts/ecosystem-contract-refinement/contracts.d.ts`.  
**Relationship:** extends the ecosystem landscape research recorded in the PR #207 discussion.  
**Change boundary:** does not modify the normative architecture, published declarations, runtime implementation, or roadmap status. The migration-first priority remains in force. This document proposes material to reconcile after migration and ownership work.

## 1. Executive conclusion

The six-layer architecture remains a good fit. The examined ecosystems do not justify adding another layer. They do reveal that several concepts currently described together need sharper ownership and explicit interfaces:

1. logical semantics versus physical representation;
2. storage location versus execution placement;
3. synchronous in-memory access versus asynchronous resource access;
4. chunked/lazy data access versus materialized arrays;
5. logical plans versus provider-specific physical plans;
6. ownership provenance versus release/lifetime responsibility;
7. metadata that changes semantics versus descriptive annotations;
8. interoperability conversion versus ecosystem API compatibility.

The recommended refinement is therefore **six layers plus explicit cross-layer contract dimensions**, not a seven-layer architecture. Keep the six layer IDs and downward dependency rule stable. Improve the layer descriptions, contract vocabulary, and interfaces used at boundaries.

The highest-value ecosystem contract families are:
- Xarray + Zarr + NetCDF/CF: labeled multidimensional data and chunked stores;
- Arrow + GeoArrow + GeoParquet: typed columnar interchange, extension metadata and ownership;
- DuckDB + DataFusion + Ibis + Substrait: relational expressions, portable plans and pluggable execution;
- STAC + COG + HTTP range access: catalog discovery and partial remote raster reads.

RAPIDS/RMM is a valuable provider stress-test, but should follow provider lifecycle and device-memory contract maturation.

## 2. Evidence and current CrossJS baseline

The current normative architecture in `docs/CORE-ARCHITECTURE.md` defines:
- L0 `env`: host/runtime/OS/CPU/GPU/native execution providers;
- L1 `compat`: language and platform compatibility;
- L2 `foundation`: types, errors, dtypes, memory/storage, collections, lifecycle and capabilities;
- L3 `domain`: CrossJS-owned semantic models and operations;
- L4 `interoperability`: formats, protocols, runtime/service bridges and translations;
- L5 `ecosystems`: selected upstream APIs, behavior, workflows and versioned compatibility profiles;
- layerless `shared`: independent generic helpers.

The current declarations and implementation already provide useful building blocks:
- `NumericStorage`: typed host/shared storage, dtype, ownership, readonly and memory-domain metadata;
- `NDArray`: shape, element strides, offset, views, negative strides, broadcasting and materialization;
- tensor transfer descriptors: dtype, shape, strides, offset, readonly, storage descriptor and host/shared layout;
- `ComputeRegistry`: operation/dtype/memory-domain provider selection and execution callbacks;
- Arrow primitive buffer descriptors: schema, validity, offsets, copy behavior and borrowed numeric views;
- Earth design contracts: resource metadata, paging, feature/raster/elevation/tile/point-cloud source interfaces, CRS and geometry metadata;
- ecosystem profile research: API mappings, claims, evidence, fixtures, platforms, compatibility status and implementation plans.

Important limitations in the current baseline:
- `NumericStorage.memoryDomain` uses `host | shared`; it is not a general memory-location model and must not be stretched to describe GPU allocations.
- `ComputeBackendCapabilities.memoryDomains` currently uses execution-oriented labels such as `cpu | webgpu`, despite the name suggesting storage domains. The existing memory-contract document already warns that storage domain and execution placement differ; the TypeScript vocabulary should enforce that distinction.
- tensor interchange layout models host/shared storage and byte strides, but not a general opaque device allocation, synchronization token, stream/queue dependency or release lease.
- current `ComputeExecutionContext` has operation, dtype, memoryDomain, options and backend, but lacks explicit input/output layout constraints, transfer plan, cancellation, execution location and result/resource ownership.
- the current public NDArray is positional and eager; it should remain a lower-level array primitive rather than absorb Xarray's named dimensions, coordinate indexes or Dataset semantics.
- current Arrow work is explicitly a partial primitive buffer adapter, not Arrow C Data Interface, IPC, Flight or GeoArrow parity.
- Earth feature/raster source contracts are useful, but a general remote byte-store/range-read abstraction should sit below domain-specific sources rather than being duplicated per format.

The current repository also contains a design-only ecosystem profile contract prototype and separate Earth ecosystem declarations. They are useful prior art, not proof that the proposed generic contracts are already adopted.

## 3. What the ecosystems actually require

### 3.1 Xarray: labeled multidimensional semantics

Xarray's DataArray is not simply an ndarray with an optional label map. Its meaningful contract includes:
- an N-dimensional data variable with fixed dtype;
- ordered named dimensions, one name per axis;
- coordinate variables, which may be one-dimensional or multidimensional and need not share the dimension name;
- coordinate indexes for label-based selection and alignment;
- attributes and variable names;
- dimension-name-based alignment and broadcasting, independent of axis order;
- label-based and positional indexing;
- Dataset as a mapping of named variables, coordinates and attributes, with shared dimensions.

Architectural ownership:
- L2: immutable descriptor/value metadata primitives and index/resource lifecycle primitives only where domain-neutral;
- L3: dimensions, coordinate variables, indexes, alignment, named broadcasting, DataArray and Dataset semantics;
- L4: NetCDF/CF, Zarr and Arrow encoding/decoding;
- L5: selected Xarray API/workflow profile.

**Recommendation:** add a distinct L3 labeled-array domain model. Do not overload NDArray or Tensor. A LabeledArray should compose an existing array-like payload with a dimension tuple, coordinate variables, indexes and attributes. Alignment policy must be explicit (exact, inner, outer, left/right or other supported policy); implicit alignment must never silently reorder or drop data without a documented rule.

### 3.2 Zarr: asynchronous chunked array storage

Zarr v3 describes an N-dimensional typed array using metadata including shape, data type, chunk grid, chunk-key encoding and a codec pipeline. A store holds metadata documents and encoded chunk bytes. Codecs are ordered bidirectional transforms between array and byte representations. Chunk grids partition array space; storage keys identify grid cells. Extensions can define data types, grids, codecs and storage behavior.

Important contract implications:
- metadata is separate from chunk payloads;
- a chunk grid is not the same thing as an NDArray stride layout;
- a chunk key is not a byte offset;
- encoded chunk bytes are not necessarily the in-memory dtype layout;
- codec stages have explicit input/output representations;
- remote/object stores require asynchronous I/O, cancellation, retries, range reads and consistency/error handling;
- sharding can group logical chunks into larger storage objects, so the physical object and logical chunk are not necessarily one-to-one.

Architectural ownership:
- L0: filesystem, HTTP, object-store, credential and native I/O providers;
- L2: generic byte store, range-read, cancellation, resource and cache contracts;
- L3: array shape/indexing and any CrossJS-native chunked/lazy array semantics;
- L4: Zarr metadata, chunk-key encoding, grids, codecs, sharding and store mapping;
- L5: selected Zarr ecosystem API/workflow compatibility.

**Recommendation:** define a generic asynchronous ByteStore/RangeReadable contract and a generic chunk-source abstraction, then implement Zarr as L4. Do not place Zarr-specific chunk metadata into NumericStorage. NumericStorage represents a materialized contiguous typed allocation; chunked storage is a source/representation that may materialize regions into NDArray.

### 3.3 Arrow C Data Interface: memory ownership and release

Arrow's C Data Interface intentionally separates type/schema description from array data. Its schema and array structures carry producer-owned release callbacks and opaque private data. It is designed for in-process, ABI-stable, potentially zero-copy exchange; it is not a persistent storage format or inter-process protocol.

Contract implications:
- a buffer descriptor alone does not fully specify who keeps memory alive;
- the producer owns the release procedure;
- consumer completion must trigger release exactly according to the interface contract;
- schema lifetime and array lifetime may be distinct;
- imported memory may be borrowed and valid only while the producer lease remains live;
- zero-copy is only valid when dtype, layout, alignment, mutability, memory domain and lifetime are compatible;
- device memory needs a different handle and synchronization contract, not an ArrayBuffer-shaped fiction.

Architectural ownership:
- L2: generic resource lease, borrowed/owned/shared/transfer ownership vocabulary, release and lifetime rules;
- L3: canonical table/array semantics;
- L4: Arrow C Data, Arrow IPC, Flight, GeoArrow, GeoParquet bridges;
- L5: PyArrow/pandas/Polars/other selected API profiles.

**Recommendation:** strengthen resource ownership and interchange interfaces before expanding Arrow support. Keep the current explicit per-column copy reporting; add a resource-lifetime model rather than implying all borrowed views remain valid indefinitely.

### 3.4 GeoArrow and GeoParquet: extension semantics belong with arrays/fields

GeoArrow builds on Arrow physical layouts but attaches geometry type and metadata at the array level, including CRS metadata. GeoParquet defines file-level metadata and per-geometry-column properties such as encoding, geometry types, CRS, orientation, edge interpretation, bounding boxes, coordinate epoch and covering information.

These are not interchangeable metadata levels:
- GeoArrow metadata describes a particular in-memory Arrow array/column;
- GeoParquet metadata describes geometry columns in a Parquet file;
- a geometry column can be carried in a table without making the whole table a geometry object;
- CRS and edge model can alter the meaning of coordinates and operations;
- planar versus spherical/geodesic edge semantics must not be inferred from coordinate numbers alone.

Architectural ownership:
- L3: CrossJS geometry, CRS, coordinate epoch, geometry collection and edge semantics;
- L4: GeoArrow memory layouts/extension metadata and GeoParquet file metadata;
- L5: selected GeoPandas/GeoArrow/other API profiles.

**Recommendation:** attach typed semantic metadata to the column/array descriptor at L3, and keep the GeoArrow and GeoParquet encoders/decoders at L4. Never silently substitute missing CRS with a guessed CRS. Preserve an explicit unknown/unspecified state and record when a format defines a default.

### 3.5 Substrait, DataFusion and Ibis: logical plans versus physical execution

Substrait is a cross-language representation for relational algebra. Its type system explicitly carries type class, nullability, variation and parameters; casts are explicit rather than relying on implicit coercion. Extension definitions describe user-defined types and function signatures. DataFusion separates logical and physical plans and reports per-partition execution metrics. Ibis emphasizes expression APIs that can target different backends.

Contract implications:
- logical relational semantics should not be tied to a single execution engine;
- a logical plan is not a physical operator tree;
- a physical plan is provider-specific and may be re-planned;
- nullability and casts are part of the type/expression contract;
- extension functions need stable names/signatures/semantics and versioning;
- execution may be partitioned, streaming, cancellable and partially materialized;
- metrics must describe actual execution and be scoped by operator/partition;
- fallback to another provider must preserve semantics and must not be silent when precision or behavior changes.

Architectural ownership:
- L2: generic task/resource/cancellation/metrics primitives;
- L3: CrossJS relational expression model, logical plan, type and null semantics;
- L4: Substrait plan serialization and external engine bridges;
- L0: DataFusion/DuckDB/native/worker/remote execution providers;
- L5: Ibis/DuckDB/DataFusion-facing API/workflow compatibility.

**Recommendation:** add a CrossJS-owned logical expression/plan model at L3 before adding multiple query engine adapters. Treat DataFusion and DuckDB as optional L0 execution providers reached through L4 bridges. Do not expose provider physical-plan classes as CrossJS public semantics.

### 3.6 STAC and COG: catalog resources versus byte access

STAC Items describe geospatial assets with spatial/temporal metadata, asset links and relationships. COG uses tiled TIFF imagery, reduced-resolution subfiles, georeferencing and HTTP range requests so consumers can fetch only required portions.

Contract implications:
- catalog discovery and asset access are separate operations;
- STAC metadata describes assets but does not itself read pixel data;
- a COG reader needs reliable byte-range access, range validation, ETag/conditional request behavior, retry/cancellation and TIFF index parsing;
- a remote asset may be partially available or unavailable;
- byte-range access must not be confused with a chunk-store key/value API;
- raster grid/georeferencing semantics belong to L3; TIFF/COG encoding belongs to L4.

Architectural ownership:
- L0: fetch/network and storage provider;
- L2: byte source, range read, request lifecycle, caching primitives;
- L3: raster grid, pixel interpretation, band/nodata/scale/offset and coordinate semantics;
- L4: STAC, GeoTIFF/COG and service protocols;
- L5: selected STAC client or geospatial workflow compatibility.

**Recommendation:** generalize the existing Earth source contracts around a lower-level byte-range resource. Keep catalog APIs and raster interpretation separate.

## 4. Refined six-layer responsibilities

No new layer is proposed. The following refinements make existing ownership more operational.

### L0 — env: providers and physical execution

Add explicit ownership of:
- host I/O providers: filesystem, HTTP, object store, database connection and credential providers;
- device/memory providers: CPU, WebGPU, CUDA and native allocations;
- provider capability discovery and actual provider instances;
- physical execution and transfer/synchronization mechanics;
- provider-specific resource handles, streams, queues and native release callbacks.

L0 must not define array alignment, SQL null semantics, geometry edge interpretation or other domain meaning.

### L1 — compat: host-language surfaces

Retain current responsibility. Clarify that:
- JS/Node/browser APIs are language/platform compatibility;
- Python/R/Julia library API compatibility is not L1; those libraries belong in L5;
- a Python bridge or R host adapter may touch L0/L4/L5 depending on responsibility, but Python syntax/stdlib emulation is L1.

### L2 — foundation: portable mechanics

Strengthen explicit shared contracts for:
- logical dtype descriptors versus physical buffers;
- host/shared/device/remote memory locations versus execution targets;
- owned/borrowed/shared/transferred relationships;
- resource leases and release/disposal;
- cancellation and deadlines;
- asynchronous byte/range access;
- generic cache and streaming primitives;
- provider capability descriptors and operation requirements;
- metrics/diagnostics envelope;
- schema/type metadata containers where semantics are generic.

Do not put labeled-array alignment, SQL null semantics, CRS rules or graph node identity into L2.

### L3 — domain: CrossJS semantic authority

Clarify that L3 owns:
- NDArray and Tensor semantics;
- a separate labeled multidimensional array / Dataset model;
- table and relational expression/query semantics;
- sparse and graph semantics when approved;
- temporal/event-time semantics when approved;
- geometry, CRS, raster, coverage, point-cloud and scene semantics;
- domain-specific null, missing, alignment, ordering, units and coordinate rules.

A domain model may be eager or lazy, dense or chunked. Those are explicit semantic/storage/execution properties, not reasons to delegate ownership to an upstream ecosystem.

### L4 — interoperability: encodings and translation

Expand the explicit examples to include:
- Arrow C Data, Arrow IPC, Arrow Flight;
- GeoArrow, GeoParquet, Parquet;
- Zarr v2/v3, NetCDF/CF, HDF5/GRIB as feasible;
- Substrait, SQL dialect bridges and ADBC/Flight SQL;
- STAC, GeoTIFF/COG, OGC API services;
- ONNX and other model/data interchange;
- DICOM and OpenUSD only if their separate domain studies are approved.

L4 translates to/from CrossJS semantics. It must report lossy conversion, unsupported extensions, materialization and resource costs.

### L5 — ecosystems: APIs and workflows

Every profile should declare:
- target name and pinned version/baseline;
- public API/workflow scope and exclusions;
- L3 semantic owner for each mapped operation;
- L4 format/protocol bridges used;
- L0 providers required/optional;
- platform matrix;
- observable behavior claims and known differences;
- copy/transfer/materialization/precision costs;
- independent fixtures and differential tests;
- evidence freshness and verification state.

A single integration may contain components in several layers. Do not force a mixed adapter into one layer merely because its directory name or upstream brand is singular.

### Layerless shared root

No change. It must remain runtime-agnostic, domain-neutral, ecosystem-neutral and independent of all six layers. Do not place ByteStore, LabeledArray, QueryPlan, CRS or provider capabilities in shared.

## 5. Cross-layer contract dimensions

Treat these as orthogonal contract dimensions, not additional architectural layers.

| Dimension | Required questions | Primary ownership |
|---|---|---|
| Semantic model | What does the value/operation mean? What are null, units, alignment, ordering and precision? | L3 |
| Representation | How are values laid out, typed, encoded, chunked or serialized? | L2/L4 |
| Location | Where do bytes/allocations reside: host, shared, device, remote? | L2/L0 |
| Execution | Where/how is an operation executed: JS, WASM, WebGPU, CUDA, native, remote? | L0 with L2 contracts |
| Access | Eager, lazy, streaming, random, range, chunk, partition? | L2/L3/L4 by semantics |
| Lifetime | Who owns/releases resources; how long is a borrowed view valid? | L2/L0 |
| Evidence | Which upstream version, platform, fixtures, claims and tests support compatibility? | L5 governance; conformance across layers |

These dimensions should be explicit in API contracts and conformance fixtures. A string field called `memoryDomain` should not ambiguously encode location and execution target.

## 6. Proposed TypeScript contract additions

The companion `drafts/ecosystem-contract-refinement/contracts.d.ts` contains an initial design-only sketch. The important proposals are summarized here.

### 6.1 Memory location and resource lifetime

Introduce a discriminated memory-location model:
- host buffer;
- shared buffer;
- device allocation with opaque handle/provider identity;
- remote resource with URI/provider identity.

Keep this separate from execution target. Keep current `NumericStorage` host/shared behavior intact; do not pretend it can wrap a GPU pointer or remote chunk store.

Introduce a resource lease with explicit `release()`, released state and optional ownership transfer. It should be idempotent where the underlying contract permits it, and release failures must be observable. A borrowed view can reference a lease without owning the source. A transfer operation must state whether it detaches, moves, copies or shares the resource.

### 6.2 Asynchronous byte and range sources

Define an asynchronous byte-source/store contract with:
- `get`, `put`, `delete`, optional `list`;
- `readRange(key, { offset, length, signal })`;
- returned byte range, total size when known, validators such as ETag and content-range;
- explicit capabilities (range support, conditional reads, atomic writes, consistency, listing);
- cancellation via AbortSignal;
- no assumption that a filesystem path, HTTP URL or object key is interchangeable.

This is generic L2; filesystem, HTTP and object-store adapters are L0; Zarr/COG/Parquet mappings are L4.

### 6.3 Chunked array descriptor

Define chunked-array metadata independently from materialized NDArray:
- shape and dtype;
- chunk grid and chunk shape;
- dimension names when available;
- fill value;
- codec pipeline;
- key encoding;
- store identity;
- optional sharding/index details;
- supported read/write and consistency capabilities.

A chunk read should identify logical chunk coordinates and return decoded values or encoded bytes with an explicit representation. A region read may span multiple chunks and may materialize an NDArray. Cache keys should include store/version/array/chunk identity and codec/schema version, not just an integer chunk coordinate.

### 6.4 Labeled arrays

Introduce:
- `DimensionName` and ordered dimensions;
- coordinate variables with their own dimension tuples;
- indexes for label selection and alignment;
- variable metadata/attributes;
- dataset mapping of variables and coordinates;
- explicit alignment/join policy;
- clear distinction between positional broadcast and dimension-name broadcast.

Keep `NDArray` as the low-level positional primitive. A labeled array composes an NDArray or lazy/chunked source and does not change NDArray's current indexing semantics.

### 6.5 Logical query plans and execution requests

Introduce an L3 logical expression/plan model with:
- typed expressions;
- explicit nullability;
- explicit casts;
- stable function identifiers and extension registry;
- relation nodes (scan, filter, project, join, aggregate, sort, limit, window as supported);
- declared ordering guarantees and determinism;
- schema and metadata.

Keep L0 execution providers behind an execution request/result boundary. A provider may expose a physical plan for diagnostics, but it does not become the canonical public plan.

### 6.6 Provider capability and execution result

Refine current `ComputeBackendCapabilities`:
- rename `memoryDomains` to an execution-neutral allocation vocabulary such as `acceptedStorageLocations`, and add a separate `executionTargets`;
- specify accepted dtype, layouts/strides, operations and precision modes;
- declare synchronization and async/cancellation support;
- declare transfer requirements and supported input/output residency;
- return the selected provider and the actual output location;
- expose measured copies/transfers/materialization, timings and per-partition/operator metrics when available;
- distinguish unsupported capability from runtime failure and fallback.

Do not make provider selection solely a string preference/priority. It should compare operation requirements with declared capabilities and explicit transfer/precision costs.

## 7. Contract design guardrails

1. **No speculative mega-interface.** Start with small stable interfaces proven by two or more concrete ecosystems.
2. **No breaking changes to current public declarations during migration.** Additive drafts first; reconcile against implementation and tests.
3. **No accidental semantics by metadata convention.** Coordinate alignment, nullability, CRS, edge model, units and timestamp/calendar semantics must be typed and tested.
4. **No fake zero-copy.** Every interchange path reports borrowed view, shared view, copied, transferred, device-resident or materialized behavior.
5. **No eager/lazy ambiguity.** A method that may perform I/O or schedule work must say so in its type and documentation.
6. **No conflation of logical and physical plans.** Domain plans are portable; provider plans are implementation-specific.
7. **No silent fallback.** Provider changes must preserve semantics; material changes in precision, ordering, execution location or performance guarantees must be visible.
8. **No universal resource interface that hides protocol semantics.** A ByteStore, range source, database connection and streaming subscription may share lifecycle primitives but should not be forced into one CRUD abstraction.
9. **No external runtime dependency creep.** External engines remain optional providers/bridges under the current dependency policy.
10. **No compatibility claims from type-shape similarity.** Require versioned claims, independent fixtures and differential conformance.

## 8. Suggested validation scenarios

The interfaces should be accepted only after small end-to-end proofs:

### Scenario A — Zarr and labeled array
- open a Zarr v3 array using an injected store;
- parse metadata without loading all chunks;
- inspect shape/dtype/grid/codecs;
- read one chunk and one region with cancellation;
- build a labeled array with dimension names and coordinates;
- perform explicit label selection/alignment;
- compare values/metadata against independently produced Python Zarr/Xarray fixtures;
- verify cache identity, copy behavior and resource release.

### Scenario B — Arrow and GeoArrow
- export/import a nullable primitive column;
- export/import a geometry extension array with CRS metadata;
- distinguish Arrow physical layout from CrossJS logical geometry semantics;
- verify ownership and release behavior for borrowed memory;
- reject unsupported nested/extension types explicitly;
- verify GeoParquet file metadata separately from GeoArrow array metadata.

### Scenario C — Substrait and query engine
- construct a CrossJS logical plan;
- verify type/nullability/cast semantics;
- serialize a supported subset to Substrait;
- execute through an optional DataFusion or DuckDB provider;
- compare results and errors to CrossJS reference semantics;
- report provider plan, partitions, metrics and transfer/materialization costs;
- ensure a provider fallback does not silently alter results.

### Scenario D — STAC and COG
- discover a STAC Item and asset;
- request only a byte range from a COG;
- validate HTTP 206/content-range/ETag behavior;
- decode required TIFF metadata/tile only;
- create CrossJS raster semantics with georeferencing, nodata and pixel interpretation;
- verify no full-file download occurred.

## 9. Recommended refinement decisions

| ID | Proposal | Recommendation | Adoption state |
|---|---|---|---|
| EC-RFC-01 | Retain six layers; add explicit cross-layer contract dimensions | Accept directionally | Proposed |
| EC-RFC-02 | Separate storage location from execution target in TypeScript | High priority after migration | Proposed |
| EC-RFC-03 | Add generic resource lease/release contract | High priority after migration | Proposed |
| EC-RFC-04 | Add async byte/range source abstraction | High priority for Zarr/COG | Proposed |
| EC-RFC-05 | Add chunked-array descriptor separate from NDArray/NumericStorage | High priority for scientific data | Proposed |
| EC-RFC-06 | Add labeled-array domain model separate from NDArray | High strategic value | Proposed |
| EC-RFC-07 | Add logical relational expression/plan model distinct from physical plans | High strategic value | Proposed |
| EC-RFC-08 | Strengthen ecosystem profile contract with layer mapping, conversion costs and evidence | Adopt existing draft direction | Proposed |
| EC-RFC-09 | Add typed GeoArrow/GeoParquet metadata mapping | After generic Arrow/lifetime contracts | Proposed |
| EC-RFC-10 | Extend provider capabilities and execution result diagnostics | After provider qualification | Proposed |

These are not adopted architecture decisions yet. They must pass the repository's architecture evolution procedure, top-down and bottom-up reconciliation, source/test audit, alternative evaluation, synchronized Markdown/JSON updates, and human approval where required.

## 10. Recommended sequencing after migration

1. Close ARCH-MIG-003 and ARCH-MIG-004, including source ownership reconciliation and provider/package evidence.
2. Reconcile this proposal with actual TypeScript declarations and runtime behavior; do not assume the draft interfaces are implemented.
3. Prioritize EC-RFC-02 and EC-RFC-03 because every ecosystem boundary depends on correct location/lifetime semantics.
4. Prototype EC-RFC-04 and EC-RFC-05 for Zarr/COG with injected providers and fixture-backed tests.
5. Prototype EC-RFC-06 with Xarray fixtures, keeping NDArray unchanged.
6. Prototype EC-RFC-07 with a small relational plan and Substrait subset.
7. Add GeoArrow/GeoParquet and STAC/COG end-to-end profiles once the generic contracts hold.
8. Update the normative six-layer Markdown and JSON only after review and explicit adoption; retain a history of rejected alternatives.

## 11. References

- Xarray DataArray: https://docs.xarray.dev/en/stable/generated/xarray.DataArray.html
- Xarray Dataset: https://docs.xarray.dev/en/stable/generated/xarray.Dataset.html
- Xarray data structures: https://docs.xarray.dev/en/stable/user-guide/data-structures.html
- Zarr v3 core specification: https://zarr-specs.readthedocs.io/en/latest/v3/core/
- Zarr sharding proposal: https://zarr.dev/zeps/accepted/ZEP0002.html
- Apache Arrow C Data Interface: https://arrow.apache.org/docs/format/CDataInterface.html
- GeoArrow extension metadata: https://geoarrow.org/extension-types.html
- GeoArrow overview and ecosystem: https://geoarrow.org/
- GeoParquet specification: https://github.com/opengeospatial/geoparquet/blob/main/format-specs/geoparquet.md
- Substrait type system: https://substrait.io/types/type_system/
- Substrait specification: https://substrait.io/spec/specification/
- Substrait extensions: https://substrait.io/extensions/
- DataFusion execution metrics: https://datafusion.apache.org/python/user-guide/dataframe/execution-metrics.html
- STAC specification: https://stacspec.org/en/about/stac-spec/
- OGC Cloud Optimized GeoTIFF: https://www.ogc.org/standards/ogc-cloud-optimized-geotiff/

## 12. Final disposition

This proposal enriches the existing six-layer model without changing its number, order or dependency direction. Its main contribution is to make the contracts between layers more precise: logical meaning, physical representation, location, execution, access pattern, lifetime and evidence.

The most reusable additions are the resource lease, asynchronous byte/range access, chunked-array descriptor, labeled-array model, logical query plan and provider capability/result contracts.

**No normative architecture or published TypeScript contract is changed by this research artifact.**