# Hyparam ecosystem research for CrossJS

**Status:** Preliminary repository-level research; follow-up is deferred until the CrossJS migration is complete.
**Reviewed:** 2027-01-01
**Scope:** Public repositories under [hyparam](https://github.com/hyparam). This is an architectural fit assessment, not a dependency approval or a claim of full source audit.

## Executive summary

Hyparam's visible portfolio is primarily browser-first data infrastructure: columnar file I/O, streaming query execution, large-data presentation, geospatial columnar data, and local/remote data analysis. It is not a WebXR or rendering ecosystem. Its value to CrossJS is complementary: useful patterns and optional adapters for large datasets, remote assets, streaming, typed-array/WASM acceleration, and visualization of structured data.

The strongest candidates for deeper post-migration investigation are:

1. **hyparquet + hyparquet-compressors + hyparquet-writer** — browser/Node columnar file I/O, range-based remote reads, pluggable codecs and writer support.
2. **squirreling + icebird** — asynchronous streaming SQL, pluggable data sources, lazy cell materialization, Iceberg table access and query execution.
3. **hightable** — virtualized, asynchronous presentation of very large datasets.
4. **hysnappy** — a small WebAssembly codec integration pattern.
5. **hyllama** — efficient metadata parsing from large binary model files using partial reads.
6. **geoparquet** — useful historical geospatial direction, but the standalone project explicitly says it is deprecated in favor of native GeoParquet support in hyparquet.

None should become a required CrossJS dependency based on this initial review.

## Repository portfolio reviewed

### Data formats and file I/O

- [hyparquet](https://github.com/hyparam/hyparquet): pure-JavaScript Parquet reader for browsers and Node.js. The README describes HTTP range requests, an asynchronous buffer abstraction, column/row filtering, metadata-only reads, TypeScript definitions, and zero runtime dependencies. It supports browser Blob inputs and remote URLs as well as Node files.
- [hyparquet-writer](https://github.com/hyparam/hyparquet-writer): companion Parquet writer with configurable schema, encoding, compression, statistics, indexes, page and row-group sizing. The README includes geometry/geography and file-reference logical types among its supported type vocabulary.
- [hyparquet-compressors](https://github.com/hyparam/hyparquet-compressors): optional decompressor package that extends hyparquet beyond its built-in uncompressed/Snappy support. The README lists gzip, Brotli, LZ4, Zstandard and LZ4_RAW support; LZO is listed as unsupported. It combines JavaScript and WASM packages.
- [hysnappy](https://github.com/hyparam/hysnappy): small WebAssembly-backed Snappy compression/decompression library. Its README describes embedding a base64-encoded WASM module in the JS distribution to avoid a separate network request.
- [hyllama](https://github.com/hyparam/hyllama): JavaScript GGUF metadata and tensor-info parser. Its README recommends reading only the file prefix, including with HTTP Range requests, rather than downloading a large model file in full.

### Querying, tables and analytical data

- [squirreling](https://github.com/hyparam/squirreling): pure-JavaScript asynchronous SQL engine. Its README describes AsyncGenerator-based row streams, lazy asynchronous cell evaluation, async user-defined functions and pluggable asynchronous data sources. It supports incremental row-batch consumption and cancellation signals.
- [icebird](https://github.com/hyparam/icebird): JavaScript Apache Iceberg client built on hyparquet and hyparquet-writer. The README describes Iceberg v1/v2/v3 table access, file and REST catalogs, SQL through squirreling, streaming batches, and experimental write features. Some integrations are optional subpaths; S3 Tables support is documented as read-only in the reviewed README.
- [hightable](https://github.com/hyparam/hightable): React virtualized table for large datasets. Its DataFrame interface supports unresolved cells, asynchronous fetches, event-driven resolution, sorting and selection. A separate dataframe subpath exposes utilities without requiring React.
- [geoparquet](https://github.com/hyparam/geoparquet): a GeoParquet-to-GeoJSON project. Its README explicitly marks the package deprecated and recommends hyparquet's native GeoParquet support instead.

### Other visible projects

The organization also contains repositories such as [hypaware](https://github.com/hyparam/hypaware), [hypaware-plugin](https://github.com/hyparam/hypaware-plugin), [squirreling-mcp](https://github.com/hyparam/squirreling-mcp), [parquet-grep](https://github.com/hyparam/parquet-grep), [git2parquet](https://github.com/hyparam/git2parquet), [codex2parquet](https://github.com/hyparam/codex2parquet), [hylang](https://github.com/hyparam/hylang), [hyperparam-cli](https://github.com/hyparam/hyperparam-cli), and [oxc](https://github.com/hyparam/oxc). These were identified from the public repository listing, but are not all reviewed in depth here. Do not infer their current maturity or suitability from repository names alone.

## CrossJS relevance

| Area | Potential value | Initial assessment |
|---|---|---|
| Remote/large asset access | Range-based reads and async byte-source abstraction | Strong pattern to study for asset and model loading; avoid coupling core to Parquet |
| Streaming and cancellation | Async iterators, lazy values, AbortSignal, early-close behavior | Strong architectural reference for large-data APIs and asynchronous platform operations |
| Compression and WASM | Pluggable codec interfaces and small embedded WASM modules | Useful optional implementation patterns; measure startup, memory and CSP implications |
| Typed-array data interchange | Columnar layouts, schema metadata, geometry/geography logical types | Relevant to CrossJS data and compute interop; validate semantics against existing contracts |
| Visualization | Virtualized viewport-driven loading and event-based resolution | Useful for optional inspection/debugging tools, not core runtime |
| Geospatial | GeoParquet and geospatial columnar storage | Relevant to existing GIS research, but the standalone geoparquet package is deprecated |
| WebXR/rendering | No direct XR session, compositor-layer or rendering engine contribution identified | Not a direct WebXR dependency candidate |

### Patterns worth investigating

1. **Async byte-source contract.** Hyparquet's AsyncBuffer exposes byte length and asynchronous slicing. Compare this with CrossJS storage, file, fetch and resource abstractions. Investigate whether a generic random-access byte-source contract could support remote assets and large binary formats without introducing format-specific APIs.
2. **Range reads and metadata-first workflows.** Evaluate partial reads, footer/header metadata, row/column projection, caching and range coalescing for large resources. Include servers that do not support HTTP Range, CORS constraints, authorization headers and changing object sizes.
3. **Pluggable codecs.** Study hyparquet's compressor injection and hysnappy's WASM loading. Keep codec selection optional and capability-driven; do not make a codec package a global runtime dependency.
4. **Streaming query contracts.** Study Squirreling's lazy cells, asynchronous row streams, source pushdown hints, cancellation and early iterator close. Compare against CrossJS's Table/Series/Column abstractions and memory/ownership contracts before proposing adapters.
5. **Virtualized data presentation.** HighTable's unresolved-cell model separates viewport demand from data resolution. This could inform optional inspection/debugging UI or examples for large tables.
6. **Format adapters.** Icebird demonstrates a higher-level client assembled from reusable file I/O, writer and query layers. Consider this as an ecosystem composition pattern, not a reason to add Iceberg to CrossJS core.

## Risks and questions for a deeper audit

- Verify current package versions, release cadence, issue activity, CI state and compatibility matrices at the time of post-migration review.
- Confirm exact package export maps, browser/Node conditions, runtime dependencies, bundle sizes and tree-shaking behavior from package manifests, not README badges alone.
- Audit licenses and provenance for each package and vendored codec independently before reuse. README license badges are not a substitute for checking LICENSE files and transitive dependencies.
- Benchmark range request counts, latency, memory peaks, cancellation and failure behavior with real remote stores and browsers.
- Check browser CSP and WASM deployment requirements, worker support, cross-origin isolation and fallback behavior.
- Compare bigint, timestamp, null/missing, nested schema, geometry and ownership semantics with CrossJS's established contracts. Avoid lossy conversion into ordinary JavaScript objects where typed storage can be retained.
- Determine whether Squirreling's SQL semantics and async execution model complement or duplicate CrossJS Table/Series capabilities.
- Treat Icebird's experimental write features and optional cloud-provider integrations as distinct maturity levels; do not generalize from its read path.
- Confirm the deprecation status of geoparquet before considering any direct integration; prefer the maintained hyparquet path if GeoParquet support is required.

## Suggested post-migration investigation sequence

1. Re-open this document and inspect current package manifests, release tags, CI and issue trackers for the shortlisted repositories.
2. Map hyparquet AsyncBuffer and Squirreling AsyncDataSource to CrossJS resource, storage and tabular contracts; write a comparison matrix before designing an API.
3. Prototype a standalone optional adapter for range-backed byte sources and measure it against existing CrossJS file/fetch abstractions.
4. Prototype streaming SQL/table interoperability only if it fills a demonstrated gap; test cancellation, lazy materialization, missing values and BigInt behavior.
5. Evaluate hysnappy/WASM codec integration and HighTable only in optional packages or tooling.
6. Record decisions, rejected options and evidence in the roadmap/decision process. Add runtime dependencies only after a measured benefit and compatibility review.

## Source links

- https://github.com/hyparam/hyparquet
- https://github.com/hyparam/hyparquet-writer
- https://github.com/hyparam/hyparquet-compressors
- https://github.com/hyparam/hysnappy
- https://github.com/hyparam/hyllama
- https://github.com/hyparam/squirreling
- https://github.com/hyparam/icebird
- https://github.com/hyparam/hightable
- https://github.com/hyparam/geoparquet
- https://github.com/hyparam/hypaware
