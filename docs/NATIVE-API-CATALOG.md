# Native API catalog

**Catalog version:** 0.1.0-0.dev.0

**Generated from:** conformance/native-api/sources.json

> Source-derived inventory with provenance links. This is not a compatibility claim, a complete ABI guarantee, or approval to reuse upstream source.

## Source inventory

| Record | Language / format | Version | Source kind | License review | Symbols | SHA-256 |
|---|---|---|---|---|---:|---|
| [bigeasy-public-types](types/util-bigeasy.d.ts) | typescript / typescript-declarations | 0.1.0-0.dev.0 | public-declaration | repository-owned | 46 | 66c883a9b560ad1c32ffba3f0cbb40ad2997183c0c9bf647791960d7ea6eb3f8 |
| [canvas-native-header](src/node/canvas/src/Canvas.h) | cpp / cpp-header | node-canvas@3.2.5 | native-provider-internal | review-required | 34 | 8cfa4132f6616e02334c6bcc12a6bb14845e74720407ff557209175b6fc49c16 |
| [protobuf-google-api-schema](src/util/protobufjs/upstream/google/protobuf/api.proto) | protobuf / protobuf | repository-source-snapshot | interoperability-schema | review-required | 20 | d706f909f2f115f4a18c6e64e38dd6c98ad647dba70c7a88f35e0b28414dab83 |
| [strategy-records-json-schema](conformance/strategy-records.schema.json) | json-schema / json-schema | draft-2020-12 | conformance-schema | repository-owned | 11 | 9e7726ce13a1af6e51c048776f5268c0499fc9c09434171d3f035df1c170a713 |

## bigeasy-public-types

Source: [types/util-bigeasy.d.ts](types/util-bigeasy.d.ts)  
Evidence: [declaration](types/util-bigeasy.d.ts), [runtime-regression-tests](test/util/bigeasy.test.mjs)
License review: repository-owned — CrossJS public declaration surface; governed by the repository license.; evidence: [repository-license](LICENSE)

Symbols: 'amalgamate', 'ascension', 'avenue', 'bTree', 'constrain', 'designate', 'destructible', 'dilute', 'eject', 'extant', 'Extant', 'fracture', 'hashFnv', 'homogenize', 'identifier', 'interrupt', 'journalist', 'keyify', 'Keyify', 'LegacyBigeasyModule', 'List', 'location', 'magazine', 'memento', 'mvcc', 'nop', 'operation', 'perhaps', 'reciprocate', 'rescue', 'riffle', 'satiate', 'semblance', 'sequester', 'skip', 'splice', 'sprintfJs', 'SprintfJS', 'stacktraceParser', 'transcript', 'turnstile', 'twiddle', 'verbatim', 'vivifyer', 'whittle', 'writeahead'

## canvas-native-header

Source: [src/node/canvas/src/Canvas.h](src/node/canvas/src/Canvas.h)  
Evidence: [native-header](src/node/canvas/src/Canvas.h), [adapter-regression-tests](test/web/canvas.test.mjs)
License review: review-required — The upstream package license and provenance are recorded, but per-file attribution and redistribution conditions must be reviewed before any new publication or reuse.; evidence: [component-license](src/node/canvas/LICENSE), [vendor-provenance](vendor/manifest.json)

Symbols: 'Canvas', 'canvas_draw_mode_t', 'Canvas::~Canvas', 'Canvas::approxBytesPerPixel', 'Canvas::CairoError', 'Canvas::Canvas', 'Canvas::createCairoContext', 'Canvas::DeregisterAllFonts', 'Canvas::destroySurface', 'Canvas::getFormat', 'Canvas::GetHeight', 'Canvas::GetStride', 'Canvas::GetStyleFromCSSString', 'Canvas::GetType', 'Canvas::GetWeightFromCSSString', 'Canvas::GetWidth', 'Canvas::Initialize', 'Canvas::ParseFont', 'Canvas::RegisterFont', 'Canvas::resurface', 'Canvas::setFormat', 'Canvas::SetHeight', 'Canvas::SetWidth', 'Canvas::StreamJPEGSync', 'Canvas::StreamPDFSync', 'Canvas::StreamPNGSync', 'Canvas::ToBuffer', 'Canvas::ToJpegBufferAsync', 'Canvas::ToPngBufferAsync', 'Closure', 'FontFace', 'PdfSvgClosure', 'text_align_t', 'text_baseline_t'

## protobuf-google-api-schema

Source: [src/util/protobufjs/upstream/google/protobuf/api.proto](src/util/protobufjs/upstream/google/protobuf/api.proto)  
Evidence: [schema-source](src/util/protobufjs/upstream/google/protobuf/api.proto)
License review: review-required — This upstream schema snapshot has not received a file-level license/attribution determination; do not treat its inclusion as license clearance.; evidence: [provenance-index](vendor/manifest.json)

Symbols: 'Api', 'google.protobuf', 'Method', 'methods', 'Mixin', 'mixins', 'name', 'name', 'name', 'options', 'options', 'request_streaming', 'request_type_url', 'response_streaming', 'response_type_url', 'root', 'source_context', 'syntax', 'syntax', 'version'

## strategy-records-json-schema

Source: [conformance/strategy-records.schema.json](conformance/strategy-records.schema.json)  
Evidence: [schema-source](conformance/strategy-records.schema.json)
License review: repository-owned — CrossJS conformance schema; governed by the repository license.; evidence: [repository-license](LICENSE)

Symbols: 'alternatives', 'category', 'CrossJS strategy record envelope', 'evidence', 'id', 'motivation', 'name', 'revisit_when', 'schema_version', 'status', 'title'

## Extractor boundaries

- JavaScript and TypeScript are declaration inventories; runtime behavior still requires tests.
- C/C++ headers are conservatively parsed; Doxygen XML is preferred for richer native references.
- Rust input is rustdoc JSON from a pinned toolchain; record the exact toolchain and source revision.
- WebAssembly input is WAT emitted from a pinned binary/toolchain; imports/exports do not prove runtime capability.
- WIT, JSON Schema and Protocol Buffers are contract/schema inputs, not implementation conformance evidence.
- Every upstream record must carry explicit license-review status; review-required records are not cleared for reuse.
- CI publishes a PR preview artifact. Immutable versioned JSON and Markdown are retained under the catalog version.
