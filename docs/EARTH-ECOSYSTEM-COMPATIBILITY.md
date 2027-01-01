# Earth ecosystem compatibility and provenance

**Status:** Draft · cross-platform contract design · 2027-01-02

## Purpose

CrossJS Earth is first and foremost a cross-platform geospatial implementation. Ecosystem compatibility identifies useful observable contracts and interoperability requirements; it does not require reproducing any product's internal architecture.

The first ecosystem candidates are CesiumJS, LuciadRIA, LuciadLightspeed and LuciadFusion. Their public documentation and observable capabilities inform independently designed contracts. Earth core remains ecosystem-neutral; compatibility profiles and adapters sit at the boundary.

## Compatibility and source-use policy

| Ecosystem | Role | Permitted reference use |
|---|---|---|
| CesiumJS | First-class compatibility and implementation reference | Study and reuse implementation code only within the applicable CesiumJS and individual dependency/asset licenses; preserve required notices and attribution. |
| LuciadRIA | First-class compatibility candidate | Public documentation, public API descriptions and black-box observation only. Author independent interfaces, contracts and tests. Do not use, copy, adapt, import or translate implementation code, examples or proprietary assets. |
| LuciadLightspeed | First-class compatibility candidate | Public documentation, public API descriptions and black-box observation only. Author independent interfaces, contracts and tests. Do not use, copy, adapt, import or translate implementation code, examples or proprietary assets. |
| LuciadFusion | First-class compatibility candidate, scoped to shared capabilities | Public documentation, public API descriptions and black-box observation only. Author independent interfaces, contracts and tests. Do not use, copy, adapt, import or translate implementation code, examples or proprietary assets. |

These are project constraints supplied by the project owner, not legal conclusions. Verify the applicable license and provenance of every concrete dependency, code sample, dataset, model, font, texture and other asset before use.

## Cross-platform prioritization

LuciadFusion is not a reason to make Earth server-centric. Prioritize a Fusion capability only when it can be expressed as a reusable geospatial capability shared with or interoperable with CesiumJS, LuciadRIA and/or LuciadLightspeed.

### Priority 0 — shared Earth capabilities

- Coordinate reference systems, axis order, units, transformations and geospatial metadata.
- Geometry, feature schemas, feature identity, properties, filtering and spatial queries.
- Raster grids, coverage windows, imagery and elevation data.
- Tile matrix sets, addressing, level of detail, availability, streaming and caching metadata.
- Hierarchical scene tiles, point clouds, mesh payloads and 3D content streaming.
- Scene/layer descriptions, visibility, attribution and lifecycle-neutral data access.
- Protocol-neutral descriptions and adapters for interoperable geospatial services and formats.

### Priority 1 — shared workflows and interoperability

- Dataset discovery and portable catalog descriptions.
- Data-source capability negotiation and format metadata.
- Paging, streaming, cancellation, partial availability and cache validation.
- Reusable preprocessing descriptions where they can also run locally or in another supported host.
- Service bindings that let browser, desktop, Node.js and other clients consume the same resource contracts.

### Priority 3 — product/server-specific capabilities

- Server installation, deployment and topology.
- Server administration, operational dashboards and monitoring.
- Server-side job orchestration and product-specific processing pipelines.
- Server user/role administration and deployment-specific security configuration.

Priority 3 work remains eligible for a later optional adapter or integration package, but must not shape the Earth core or block cross-platform milestones. Generic authentication and authorization abstractions may be considered separately when they solve a real multi-environment need.

## Architectural placement

1. **Earth core** owns portable values and semantics: CRS, coordinates, geometry, feature schemas, raster/elevation definitions, tile addressing, resource metadata, availability and cancellation.
2. **Earth data and scene components** compose portable sources into layers and views without requiring a network server or browser.
3. **Interoperability adapters** map concrete ecosystem APIs and OGC/other format protocols to those shared contracts. Adapter-specific differences remain explicit at the boundary.
4. **Environment providers** implement transport, storage, decoding, scheduling and rendering for browser, Node.js, workers and other supported hosts.
5. **Server integrations** are optional consumers/providers of the same contracts; server deployment and administration are not core Earth responsibilities.

The same data-source contract should be usable with a local file, in-memory source, browser request, Node.js transport, desktop host or remote service where the environment supplies the relevant provider. Core contracts must not assume a browser window, DOM, WebGL, WebGPU, Node filesystem APIs or a particular server runtime.



## Adapter profile records

The first versioned ecosystem mappings are maintained in [Earth ecosystem adapter compatibility profiles](EARTH-ECOSYSTEM-ADAPTER-PROFILES.md) and `conformance/earth/ecosystem-adapter-profiles.json`. These profiles map documented capabilities to the neutral TypeScript contracts and record version, provenance, clean-room/license policy, scope exclusions and evidence maturity. All mappings remain candidates until black-box observation and independent conformance tests exist.

## Standards versus product-specific protocols

Prefer standards-based compatibility profiles for shared interchange: OGC 3D Tiles, I3S, WMS, WFS, WCS, WMTS, CSW, GeoPackage and other independently specified formats/protocols. Keep protocol details in adapters; core contracts expose normalized feature, raster, imagery, elevation, tile, scene-tile and catalogue semantics.

LuciadFusion also documents product-specific delivery protocols and formats, including LTS, HSPC, ECWP and panoramic services. These are optional adapter candidates only. Their presence does not justify adding product-specific protocol concepts to Earth core. Before prioritizing one, verify whether it unlocks a reusable capability or meaningful interoperability with the other ecosystems, and record its format/protocol provenance and independent test evidence.

## Compatibility evidence method

For each candidate capability, keep these stages separate:

1. **Source evidence:** public documentation/API reference, product/version, URL, access date and relevant documented behaviour.
2. **Observation:** independently observed inputs, outputs, state transitions, errors and edge cases. Record environment and test conditions.
3. **Inferred contract:** the smallest stable observable behaviour supported by evidence; mark uncertainty and unverified assumptions.
4. **CrossJS contract:** independently authored TypeScript interfaces, semantics and conformance fixtures.
5. **Compatibility profile:** optional adapter-specific mappings, deviations and unsupported cases.
6. **Implementation:** independent Earth code, or license-compliant CesiumJS reuse where expressly appropriate and documented.

Do not mechanically translate a Java API class hierarchy into TypeScript. Extract reusable geospatial capabilities and observable contracts, then design idiomatic TypeScript interfaces. Product-specific names may appear in adapter documentation where needed, but must not leak into neutral Earth core types without a demonstrated semantic reason.

## Initial shared contract coverage

The first design-only contract file is conformance/earth/ecosystem-interoperability-contracts.d.ts. It currently sketches:

- resource identity, metadata, attribution, links and availability;
- paged catalogues and cancellable feature queries;
- feature schemas, property definitions, geometry and filtering;
- raster grid georeferencing, bands, no-data values and window reads;
- protocol-neutral rendered map-image requests and payloads, including spatial extent, output dimensions and attribution;
- elevation descriptors, vertical references and explicit no-data/out-of-coverage samples;
- tile matrix sets, addresses, payloads and expiry/ETag metadata;
- lazily traversable scene-tile hierarchies with spatial volumes, geometric error, refinement semantics and separately retrievable content;
- point-cloud descriptors, typed attributes, spatial queries and streamed chunks;
- layer descriptors and portable content-source unions;
- camera/view transforms, scene snapshots, layer composition and atomic scene updates;
- terrain tile sources with explicit CRS, vertical reference and height-grid semantics;
- protocol-neutral service descriptions and optional provider bindings.

It deliberately does not define server deployment, service administration, user management or processing-job orchestration.

These declarations are proposals, not implemented or published package APIs. They must be checked against existing Earth core contracts and independently tested before promotion.

## Public documentation provenance

The following official documentation portals are the initial evidence index. Record a precise product release/API version when a specific compatibility profile is researched; do not infer a version from a general portal landing page.

| Candidate | Official reference | Version evidence |
|---|---|---|
| CesiumJS | https://cesium.com/learn/cesiumjs/ref-doc/ | Pin the exact npm package/API version for each profile. |
| LuciadRIA | https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/reference/LuciadRIA/index.html | 2026.1 documentation stream; exact API page version must be pinned per profile. |
| LuciadLightspeed | https://dev.luciad.com/portal/reference/LuciadLightspeed/index.html | Developer portal documentation stream observed as 2026.1; verify exact API patch version per profile. |
| LuciadFusion | https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/components.html | Documentation stream observed as 2026.1; verify exact API/REST reference version per profile. |

Luciad documentation is used only for the public-documentation and clean-room analysis described above. No Luciad implementation codebase, source, samples or proprietary assets are used by these contracts. The Fusion documentation specifically identifies client-consumable WMS, WFS, WCS, WMTS, CSW and OGC 3D Tiles services, as well as LTS elevation/coverage delivery, point-cloud and reality-mesh streaming, and I3S. These are treated as evidence for shared data and streaming capabilities, not as a reason to reproduce Fusion server operations. See the official [Fusion components overview](https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/components.html), [component architecture and data capabilities](https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/articles/guide/lf_tiers.html), and [Studio versus Web Server Suite architecture](https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/articles/tutorial/fusion/choose_technology.html).


## Capability evidence cross-check

These links establish candidate capability areas, not compatibility conformance. Every adapter profile must pin its exact product/API version and independently verify behaviour.

| Ecosystem | Useful public evidence | Shared areas to investigate |
|---|---|---|
| CesiumJS | [Feature overview](https://cesium.com/platform/cesiumjs/), [3D Tiles API](https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html), [imagery guide](https://cesium.com/learn/cesiumjs-learn/cesiumjs-imagery/) | 3D Tiles, terrain and imagery layers, vectors and geometry, time-dynamic data. The CesiumJS project is Apache-2.0 licensed; individual dependencies and assets still require their own provenance/license checks. |
| LuciadRIA | [Component overview](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/articles/guide/ria_tiers.html), [3D Tiles and point clouds](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/articles/tutorial/tileset3dpainting/visualize_pointcloud.html), [raster configuration API](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/reference/LuciadRIA/interfaces/_luciad_ria_model_RasterConfiguration.RasterConfiguration.html) | CRS transformations, geometry, feature/vector data, imagery, elevation rasters, 3D Tiles, point clouds and mesh layers. |
| LuciadLightspeed | [Component overview](https://dev.luciad.com/portal/productDocumentation/LuciadLightspeed/docs/articles/guide/lls_tiers.html), [Java API reference](https://dev.luciad.com/portal/reference/LuciadLightspeed/index.html) | Geodesy, data models, raster/vector formats, terrain, point clouds, reality meshes, 3D Tiles and I3S. |
| LuciadFusion | [Components and services](https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/components.html), [component architecture](https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/articles/guide/lf_tiers.html), [Studio versus Web Server Suite](https://dev.luciad.com/portal/productDocumentation/LuciadFusion/docs/articles/tutorial/fusion/choose_technology.html) | Client-consumable feature, raster, elevation, tile, catalogue, mesh and point-cloud delivery. Server deployment and administration remain out of scope for the core contracts. |

## Open questions

- Which OGC API and service protocol bindings should be the first independently tested adapters?
- Should feature filtering use a minimal portable expression model, with protocol-specific expressions isolated in adapters?
- Which raster sample encodings and block ownership models should be standardized first?
- How should tile matrix definitions represent non-square tiles, variable matrix dimensions and non-standard origins?
- Which temporal, vertical datum and dynamic CRS metadata are required by the first real workflows?
- Which service capabilities can be discovered generically, and which require explicit adapter metadata?
\n## LuciadFusion evidence notes\n\n- The 2026.1 component documentation lists WMS, WFS, WCS, WMTS, CSW, OGC 3D Tiles, LTS, MBTiles and point-cloud/reality-mesh related services.\n- The component overview describes data cataloguing, metadata harvesting, tiled coverages, raster/vector formats and on-the-fly publication.\n- The product architecture distinguishes Studio/Platform, OGC Web Server Suite and preprocessing components. These server products remain lower-priority integration contexts; their shared outputs and data contracts are the relevant Earth targets.\n- The OGC 3D Tiles, point-cloud, raster, elevation, feature, catalogue and tile capabilities should be compared against client-side support in CesiumJS, LuciadRIA and LuciadLightspeed before any adapter-specific work is prioritized.\n