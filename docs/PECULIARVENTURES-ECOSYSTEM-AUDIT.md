# PeculiarVentures ecosystem audit: portability, reuse and CrossJS architecture

**Status:** Research first draft; no source port or dependency adoption approved.
**Reviewed:** 2027-01-01
**Repository census:** 79 public repositories returned by GitHub organization search at review time. Repository descriptions, default-branch READMEs, selected package manifests, license files and monorepo package READMEs were inspected. This is a source-surface audit, not a complete line-by-line code/security audit of all 79 repositories.

## Executive recommendation

Do not treat the PeculiarVentures organization as one library suite to import. It contains several distinct generations and product families: current TypeScript/JavaScript format libraries; older/archived implementations; native/hardware providers; Go/C# reference implementations; demos, release artifacts and test corpora.

CrossJS's no-external-JavaScript-production-dependency rule means that an npm package cannot simply be added as a runtime dependency. For any useful JS implementation, either (a) internalize an audited, license-compatible subset with provenance and tests, or (b) independently implement the public standard/observable behavior. For non-JS/native providers, keep them optional and behind explicit environment capabilities; preserve a pure-JS baseline.

**Recommended dispositions**

| Area | Recommendation | CrossJS ownership |
|---|---|---|
| ByteStream.js / pvutils / @peculiar/utils | **Partial port** of primitive behavior after API and edge-case audit; avoid wholesale package import | `shared` for small host-independent helpers; `foundation` for byte buffers, integer codecs, memory ownership; `interoperability` for PEM and format converters |
| ASN1.js / asn1-schema | **Partial port / standards implementation**; prioritize BER/DER core and schema definitions required by selected formats | `interoperability` |
| Font.js | **Partial port** of TrueType parsing, validation, subsetting and writing if font/document workflows are accepted; use as behavioral reference | `interoperability` for font file formats; `domain` only for text layout/rendering semantics |
| pdf | **Interface/format compatibility only initially; independent partial implementation** if PDF workflows become a priority. Do not copy the repository source absent an explicit AGPL decision | `interoperability` for PDF format and signing/encryption adapters; `domain` for document object/layout abstractions |
| @peculiar/json-schema | **Interface/behavior reference; partial port** of useful validation/serialization semantics only; prioritize JSON Schema standard dialects, not decorator syntax | `interoperability` for JSON Schema format; `foundation` for generic validation primitives |
| PKI.js / @peculiar/x509 | **Partial port by standards/workflow**: ASN.1 structures, X.509, CSR, CRL, CMS, OCSP/TSP as separately scoped modules | `interoperability` |
| xmldsigjs / CAdES / XAdES | **Interface and workflow compatibility first; selective partial port** when XML signature workflows are required | `interoperability` |
| @peculiar/ssh | **Partial port / format adapter** for SSH key and certificate encoding/signing workflows | `interoperability` |
| WebCrypto / asmcrypto / webcrypto-core | **Provider-neutral interface only** for WebCrypto; use platform crypto providers. Do not adopt a custom crypto implementation as a default | `compat` API surface; `env` providers; `interoperability` key/format adapters |
| PKCS#11 / Graphene / Fortify / webcrypto-local | **Interface-only plus optional native/desktop provider adapters**; no pure browser replacement for physical HSM/smart-card capabilities | `compat` PKCS#11/WebCrypto surfaces; `env` native/hardware/local-service providers |
| GammaCV | **Reference-only initially; partial port** of selected vision kernels only after workload evidence | `domain` vision algorithms; `env` WebGL/WebGPU providers |
| ACME | **Protocol interface and selective client implementation**; avoid importing AGPL source | `interoperability` |
| CEF, MTA-QR, PIV, SCP, FIDO | **Standards/protocol compatibility and cross-language test vectors**; independent JS implementation for demanded profiles | `interoperability`; `env` device transports |
| Apps, demos, CLIs, docs, sample corpora | **Reference/test-fixture only** unless a separate user-facing product is explicitly in scope | Tests/examples/docs; not runtime layers |

## Repository-by-repository census

The 79 repositories were grouped by their apparent primary purpose. “Reference” means useful for API/workflow examples, test vectors or architecture; it does not imply code reuse.

### Binary, font, document and serialization

| Repository | Findings and usefulness | Recommendation |
|---|---|---|
| [ByteStream.js](https://github.com/PeculiarVentures/ByteStream.js) | `bytestreamjs` 3.0.0; pure JS byte/bit reading, writing and searching over ArrayBuffer/Uint8Array; BSD-3-Clause; ESM, Node >=20.19 / >=22.12; no runtime dependencies in manifest. | **Partial port**. Strong candidate for binary cursor/bit-reader behavior, bounds checks, endian semantics and test vectors. Design CrossJS's own streaming/buffer contracts; don't inherit SeqStream's public API as internal architecture. |
| [pvtsutils](https://github.com/PeculiarVentures/pvtsutils) | Evolved to `@peculiar/utils` 4.2.0; byte/text/base64/hex/integer/converter/PEM helpers; MIT; ESM and modern Node engine. | **Partial port**. Existing target `pvtsutils` already registered. Split helpers by semantics and ownership; preserve safe integer/BigInt, signedness, endianness and encoding edge cases. |
| [pvutils](https://github.com/PeculiarVentures/pvutils) | Older common utility package; dates, hex, base conversion, ArrayBuffer concatenation; now largely superseded for modern packages by `@peculiar/utils`. | **Reference-only / selective helper port**. Avoid duplicate utility generations; compare behavior against the modern package. |
| [Font.js](https://github.com/PeculiarVentures/Font.js) | `fontjs` 4.0.0 parses, edits, subsets and writes TrueType; BSD-3-Clause; browser/Node; depends on @peculiar/utils and peers on bytestreamjs. | **Partial port**. High-value binary-format target if document rendering/export is in scope. Prioritize sfnt directory, required tables, cmap/glyph mapping, metrics, composite glyphs, validation, subsetting and deterministic writer. Define explicit OpenType/WOFF/variable-font exclusions rather than implying universal font support. |
| [pdf](https://github.com/PeculiarVentures/pdf) | Monorepo `@peculiar/pdf-*` 2.0.1: core PDF objects, document creation/editing, forms/signatures, font handling, copy/filter, JSON form data and repair. Browser via bundler and Node; WebCrypto; repo is AGPL-3.0. | **Interface/format compatibility first; independent partial port**. Excellent feature map and behavior reference, but AGPL source reuse has material distribution/network obligations. Do not copy source without a deliberate legal/license decision. Prioritize parsing/object model, incremental updates, xref, streams, metadata, forms and signatures as separate milestones. |
| [pdf.js](https://github.com/PeculiarVentures/pdf.js) | Repository is a PDF.js viewer distribution/fork based on Mozilla PDF.js; includes native canvas build caveats. | **Reference-only**. Do not duplicate the Mozilla project or import its large JS runtime. If PDF rendering is needed, evaluate upstream Mozilla PDF.js independently and assess its license/worker/CMap/font assets. |
| [pdf-enc](https://github.com/PeculiarVentures/pdf-enc) | React/Vite demo for password-protecting PDFs using `@peculiar/pdf-doc`. | **Example/reference only**; not a PDF engine. |
| [ExamplePDFs](https://github.com/PeculiarVentures/ExamplePDFs) | Signed, unsigned, malformed, certified and timestamped PDF samples. | **Test corpus candidate**. Check redistribution rights and sanitize before vendoring; build positive/negative PDF signature and parser fixtures. |
| [json-schema](https://github.com/PeculiarVentures/json-schema) | `@peculiar/json-schema` 3.0.0; decorator-driven TypeScript class serialization, parsing and validation; MIT; modern ESM. | **Partial port / behavior reference**. Do not make experimental TypeScript decorators a CrossJS contract. Prioritize standards-compliant JSON Schema dialects, validation errors, coercion policy and safe parsing; retain class/decorator sugar only as an optional compat facade if desired. |
| [xml-core](https://github.com/PeculiarVentures/xml-core) | XML-to-JSON/JSON-to-XML schema helpers; archived and merged into xmldsigjs monorepo. | **Reference-only**; use current monorepo implementation as source of truth, and avoid legacy duplicate. |
| [xml-schema](https://github.com/PeculiarVentures/xml-schema) | Older decorator-based XML schema parsing/serialization package. | **Reference-only / defer**; current XMLDSIG monorepo is the maintained successor for related functionality. |
| [tsprotobuf](https://github.com/PeculiarVentures/tsprotobuf) | TypeScript decorators and helpers for Protobuf messages. | **Interface/format compatibility only**; prefer canonical .proto descriptors and a provider-neutral codec contract. Compare semantics with established Protobuf implementations; no need to adopt decorator model. |

### Cryptography, PKI, identity and secure hardware

| Repository | Findings and usefulness | Recommendation |
|---|---|---|
| [ASN1.js](https://github.com/PeculiarVentures/ASN1.js) | `asn1js` 4.1.0; pure JS BER decoder/encoder; BSD-3-Clause; depends on @peculiar/utils. | **Partial port**. A foundational format parser for X.509, CMS, PKCS and other standards. Implement bounded BER/DER core and required universal types; explicitly test indefinite lengths, malformed lengths, OIDs, integers, bit strings, SET ordering, canonical DER and resource limits. |
| [asn1-schema](https://github.com/PeculiarVentures/asn1-schema) | TypeScript schema classes/decorators for common ASN.1 structures; modern v3 generation. | **Partial port / generated-schema reference**. Import only schemas required by selected formats; define schemas from standards in CrossJS-owned form. Keep a single ASN.1 runtime identity where interop requires class identity. |
| [PKI.js](https://github.com/PeculiarVentures/PKI.js) | `pkijs` 4.1.0; TypeScript formats/algorithms for certificates, PKCS#10, CMS, OCSP and TSP; uses WebCrypto rather than implementing crypto; BSD-3-Clause. Depends on @noble/hashes, @peculiar/utils, bytestreamjs; peer asn1js. | **Partial port by standard/workflow**. High interoperability value. Audit and internalize required JS dependencies if code is reused. Keep crypto operations behind CrossJS provider contracts; don't copy third-party JS code into production without provenance/license audit. |
| [x509](https://github.com/PeculiarVentures/x509) | `@peculiar/x509` 3.1.1; certificates, CSRs and CRLs; MIT; relies on @peculiar ASN.1 schema packages and @peculiar/utils. | **Partial port**. Useful focused X.509 API/behavior target; prefer shared ASN.1 primitives and explicit chain-validation/trust-store policy rather than importing a full PKI stack. |
| [webcrypto](https://github.com/PeculiarVentures/webcrypto) | `@peculiar/webcrypto` Node-oriented WebCrypto implementation; README explicitly says research/experimentation and further security review needed; based on Node crypto API. | **Interface-only/provider reference**. CrossJS should expose WebCrypto-compatible behavior through compat and native crypto in env. Do not adopt this implementation as a production crypto engine without independent security review. |
| [webcrypto-core](https://github.com/PeculiarVentures/webcrypto-core) | Input-validation layer shared by Peculiar WebCrypto polyfills; README says it is probably not useful unless creating a WebCrypto polyfill. | **Reference-only**. Reuse validation ideas/tests only if implementing a compat facade. |
| [webcrypto-liner](https://github.com/PeculiarVentures/webcrypto-liner) | Historical browser WebCrypto bug/algorithm polyfill; legacy browser matrix. | **Reference-only / defer**. Browser APIs have evolved; build a current capability matrix rather than porting old user-agent patches. |
| [asmcrypto.js](https://github.com/PeculiarVentures/asmcrypto.js) | MIT JS cryptographic algorithms, v2.3.2, last repository update 2020; README says custom RNG removed due security confidence concerns. | **Reference-only; do not make default crypto provider**. If algorithm gaps are material, evaluate individual primitives against current standards, vectors, constant-time properties and independent audits. Prefer native WebCrypto/Node crypto or audited specialist providers. |
| [xmldsigjs](https://github.com/PeculiarVentures/xmldsigjs) | Current monorepo 3.2.0 includes xml-core, XMLDSIG and XAdES; browser/Node WebCrypto; MIT. | **Interface + selective partial port**. Valuable for XML signature interoperability but niche and complex. Specify canonicalization, transform allowlists, external-reference resolution, key selection and algorithm policy; guard against XML signature wrapping and XXE. |
| [xadesjs](https://github.com/PeculiarVentures/xadesjs) | Archived standalone repository; merged into xmldsigjs monorepo. | **No separate port**; track through xmldsigjs only. |
| [CAdES.js](https://github.com/PeculiarVentures/CAdES.js) | Pure JS CAdES advanced CMS signatures, designed to work with PKI.js/ASN1js/PAdES. | **Partial protocol profile only** if qualified electronic-signature workflows are in scope; otherwise reference. Keep CMS and signature policy semantics distinct. |
| [ssh](https://github.com/PeculiarVentures/ssh) | `@peculiar/ssh` 3.0.0; browser/Node parsing, serialization, conversion and SSH certificates/signatures over WebCrypto; MIT. | **Partial port**. Useful format interoperability for SSH keys/certificates. Separate wire formats from crypto provider operations; support algorithm registry explicitly. |
| [acme-ts](https://github.com/PeculiarVentures/acme-ts) | TypeScript ACME client/server monorepo; data layers include memory and DynamoDB; AGPL-3.0. | **Protocol/interface + independent client partial port**. RFC 8555 workflow is useful, but avoid source reuse unless AGPL is deliberately accepted. Server, persistence and HTTP framework are not core CrossJS responsibilities. |
| [acme-cs](https://github.com/PeculiarVentures/acme-cs) | C# ACME client/server implementation. | **Cross-language reference only**; compare protocol semantics and interoperability, not a JS source port. |
| [go-jose](https://github.com/PeculiarVentures/go-jose) | Go JOSE implementation (JWS/JWE/JWT); upstream/fork relation should be checked before attribution/reuse. | **Reference and differential test target** for JOSE formats; no direct port needed unless JOSE workflows are prioritized. |
| [CEF](https://github.com/PeculiarVentures/cef) | BSD-3-Clause encrypted container/exchange format using COSE, CBOR, AES-GCM, multiple recipients and PQC-ready algorithms. | **Partial format/protocol implementation** if encrypted file exchange is in scope. Pin spec revision and test vectors; independently review cryptographic composition, nonce/key lifecycle, metadata leakage and algorithm agility. |
| [2key-ratchet](https://github.com/PeculiarVentures/2key-ratchet) | Archived Double Ratchet/X3DH TypeScript and Go implementations with byte-level interop tests. | **Reference/test-vector only**; do not port a bespoke secure-messaging protocol without current spec, maintenance and security review. |
| [pkcs11js](https://github.com/PeculiarVentures/pkcs11js) | Native Node-API binding to PKCS#11 2.40; Node >=18; recommends Graphene for higher-level API. | **Optional env provider** only. Hardware/vendor module and native ABI are inherently host-specific. |
| [graphene](https://github.com/PeculiarVentures/graphene) | TypeScript object-oriented PKCS#11 interface over native module; tested with SoftHSM and HSMs. | **Interface/compat target + optional provider adapter**. Keep device sessions, slots, object handles and login state explicit; never claim browser/WASM parity for a physical token. |
| [graphene-cli](https://github.com/PeculiarVentures/graphene-cli) | CLI for PKCS#11 device management and testing. | **Developer-tool/reference only**. |
| [node-webcrypto-p11](https://github.com/PeculiarVentures/node-webcrypto-p11) | WebCrypto-like API backed by PKCS#11; README warns research/experimentation and further security review. | **Optional env provider reference**; not portable pure JS and not production default. |
| [node-webcrypto-ossl](https://github.com/PeculiarVentures/node-webcrypto-ossl) | Archived/deprecated OpenSSL native WebCrypto polyfill; README recommends current Node WebCrypto / @peculiar/webcrypto. | **Exclude/defer**; superseded. |
| [boringssl-mtc](https://github.com/PeculiarVentures/boringssl-mtc) | Large BoringSSL source fork/mirror; BoringSSL explicitly warns it is not intended as a general third-party library and does not guarantee API/ABI stability. | **Native provider/reference only**; do not make it a portable CrossJS dependency or copy it wholesale. Prefer platform crypto APIs; any bundled provider needs independent build, license, security and maintenance review. |
| [pvpkcs11](https://github.com/PeculiarVentures/pvpkcs11) | Cross-platform native PKCS#11 wrapper over OS/browser crypto stores and hardware providers; research warning. | **Provider architecture reference only**; platform adapters belong in env. |
| [webcrypto-local](https://github.com/PeculiarVentures/webcrypto-local) | Local cross-platform service exposing PKCS#11 over Protobuf, with 2key-ratchet secure channel and user approval policy; uses C++ Node addons. | **Optional external service adapter**; model trust, origin policy, user consent, transport authentication and local attack surface. Not a browser-only replacement. |
| [Fortify](https://github.com/PeculiarVentures/fortify) / [fortify-releases](https://github.com/PeculiarVentures/fortify-releases) | Desktop Electron service exposing smart cards, certificate stores and enrollment to web apps over localhost; original app archived, release repository active; AGPL-3.0. | **Interface-only plus optional local-service provider**. Valuable pattern for bridging web to OS stores; security boundary and local service are outside pure JS/WASM. Do not reuse AGPL source without legal decision. |
| [fortify-tools](https://github.com/PeculiarVentures/fortify-tools) / [fortify-examples](https://github.com/PeculiarVentures/fortify-examples) | Web UI and examples for Fortify certificate-store workflows. | **Examples/reference only**. |
| [attestation](https://github.com/PeculiarVentures/attestation) | Current TypeScript packages for common attestation result contracts, Marvell HSM and Yubico PIV evidence, CLI. | **Partial protocol/format adapters**. Keep vendor evidence parsers separate; trust roots, attestation claims and verification policy must be explicit. Hardware provider remains env. |
| [tl-create](https://github.com/PeculiarVentures/tl-create) | CLI building trust lists from Mozilla/Microsoft/Apple/EU sources. | **Reference only**. Trust root acquisition and update pipeline are security-sensitive; don't embed a stale static trust list. |
| [csrhelp](https://github.com/PeculiarVentures/csrhelp) | CSR helper utility/repository. | **Reference only**; functionality likely subsumed by current PKI/X.509 APIs; verify active scope before adding profile. |
| [pvcms](https://github.com/PeculiarVentures/pvcms) | Minimal/README-only CMS-related repository in current visible tree. | **Defer** pending source and maintenance inspection. |
| [webcrypto-test](https://github.com/PeculiarVentures/webcrypto-test) / [pv-webcrypto-tests](https://github.com/PeculiarVentures/pv-webcrypto-tests) | Reusable WebCrypto test suite plus older browser test harness; older harness explicitly says incomplete. | **Test-only reuse/reference**. Convert relevant test vectors into CrossJS conformance fixtures after licensing and provenance review. |
| [pkcs11test](https://github.com/PeculiarVentures/pkcs11test) | CLI to exercise PKCS#11 algorithms/devices. | **Test/tooling reference only**. |
| [webcrypto.dev-examples](https://github.com/PeculiarVentures/webcrypto.dev-examples) / [webcrypto-docs](https://github.com/PeculiarVentures/webcrypto-docs) | Examples and documentation for WebCrypto algorithms and storage. | **Documentation/test reference only**; verify current WebCrypto spec and runtime behavior independently. |

### Computer vision, smart-card protocols and multi-language references

| Repository | Findings and usefulness | Recommendation |
|---|---|---|
| [GammaCV](https://github.com/PeculiarVentures/GammaCV) | MIT WebGL computer-vision graph library; image filters, edge detection, HOG, segmentation, histogram and feature extraction. | **Reference-only first; partial port** for selected kernels if image workloads justify it. Compare with CrossJS's own domain kernels and WebGPU; WebGL graph API is not the architecture to copy wholesale. |
| [CV-PhotoCapture](https://github.com/PeculiarVentures/CV-PhotoCapture) | Browser demo for face/eye/mouth recognition and profile capture. | **Demo/reference only**; no generic CV foundation. |
| [js-zxing-pdf417](https://github.com/PeculiarVentures/js-zxing-pdf417) | Browser PDF417 barcode decoder port based on ZXing; Apache-2.0; README notes detection reliability limitations and BigInteger.js dependency. | **Partial port / format target** only if barcode/identity-document use cases are required. Preserve provenance and improve detection via independent fixtures; do not import external JS dependency. |
| [scp](https://github.com/PeculiarVentures/scp) | Go GlobalPlatform SCP03/SCP11 secure-channel implementation with transport interfaces, typed security-domain operations and byte-level independent reference checks. | **Protocol/interface reference; selective JS port** if smart-card support is prioritized. Device transport remains env; key/session secrecy and command sequencing require strict tests. |
| [piv-go](https://github.com/PeculiarVentures/piv-go) | Go PIV SDK/CLI with ISO 7816, APDU/TLV, PC/SC, emulator and vendor adapters. | **Protocol/reference and test-vector source**. Port protocol encoders/parsers and public PIV behavior selectively; PC/SC/USB device access remains optional native env provider. |
| [fido-go](https://github.com/PeculiarVentures/fido-go) | Experimental Go FIDO authenticator SDK/CLI; transport/protocol/client separation; incomplete BLE and hardware coverage. | **Reference-only / interface target** initially; implement CTAP/U2F wire formats in JS only when required. USB/NFC/BLE transports remain env adapters. |
| [mta-qr-demo](https://github.com/PeculiarVentures/mta-qr-demo) | Cross-language Go/TS/Rust/Java reference for Merkle Tree Assertions for Verifiable QR Codes; shared interop matrix; README lists known incomplete Mode 2 verification. | **Interoperability reference and fixtures**; do not adopt incomplete verification as trusted behavior. |
| [cef](https://github.com/PeculiarVentures/cef) | Also listed above as a portable encrypted container format. | See CEF disposition above. |
| [cardforensics](https://github.com/PeculiarVentures/cardforensics) | Browser-side APDU trace forensic analyzer, token identity extraction, ISO 7816 parsing, PIV/EMV/FIDO/GlobalPlatform recognition, threat analysis and deterministic evidence export. | **Reference/test corpus only initially**. Candidate protocol parsers and dictionaries can become interoperability fixtures; forensic conclusions must be evidence-backed, never presented as definitive security assurance. |
| [apdu-viewer](https://github.com/PeculiarVentures/apdu-viewer) | Browser APDU trace parser/visualizer with CLA/INS/P1/P2/Lc/Le, TLV tree and status-word lookup. | **Reference/demo only**; underlying APDU/TLV primitives may inform protocol tests. |
| [GammaCV](https://github.com/PeculiarVentures/GammaCV) | Also relevant to image processing. | See CV disposition above. |

### Applications, product sites, release assets and general tooling

| Repository | Purpose | Recommendation |
|---|---|---|
| [fortify](https://github.com/PeculiarVentures/fortify) | Archived Fortify desktop app source; AGPL-3.0. | Reference-only; current release repo is separate. |
| [fortify-releases](https://github.com/PeculiarVentures/fortify-releases) | Desktop binary releases and usage docs. | Optional product/provider integration, not source port. |
| [fortify-prepare](https://github.com/PeculiarVentures/fortify-prepare) | Fortify preparation/release helper. | Tooling reference only. |
| [pv-certificates-viewer](https://github.com/PeculiarVentures/pv-certificates-viewer) / [PVCertViewer](https://github.com/PeculiarVentures/PVCertViewer) | Certificate viewer applications; one repository's README was unavailable from the current API path. | UI/reference only; core X.509 parser is the reusable concept. |
| [peculiar-ui](https://github.com/PeculiarVentures/peculiar-ui) / [peculiar-react-components](https://github.com/PeculiarVentures/peculiar-react-components) | React component and color utility libraries. | UI-only, out of CrossJS core scope. Color algorithms may be separately assessed as a small domain utility. |
| [goodkey-demo-ca](https://github.com/PeculiarVentures/goodkey-demo-ca), [goodkey-demo-ui-web](https://github.com/PeculiarVentures/goodkey-demo-ui-web), [goodkey-cms-example](https://github.com/PeculiarVentures/goodkey-cms-example), [goodkey-presentation](https://github.com/PeculiarVentures/goodkey-presentation) | Demo CA, demo web UI, PHP CMS signing example and presentation. | Workflow/reference only; not library ports. |
| [goodkey-win-signtool-action](https://github.com/PeculiarVentures/goodkey-win-signtool-action) | GitHub Action for Windows code signing via GoodKey service. | Workflow integration reference only. |
| [goodkey-downloads](https://github.com/PeculiarVentures/goodkey-downloads) | Installer distribution and operational notes. | No CrossJS runtime relevance. |
| [hancock-samples](https://github.com/PeculiarVentures/hancock-samples) | API integration examples. | API examples only. |
| [validatewallet](https://github.com/PeculiarVentures/validatewallet) and [validatewallet.com](https://github.com/PeculiarVentures/validatewallet.com) | Product website/application sources. | Product-specific reference only. |
| [mdl-state-of-the-nation](https://github.com/PeculiarVentures/mdl-state-of-the-nation) | mDL deployment dashboard and data pipeline; consumes VICAL, X.509 and web-discovered trust data. | Workflow reference and possible fixtures for mDL/VICAL formats; dashboard itself is out of core scope. |
| [outdoorlivingconcepts.net](https://github.com/PeculiarVentures/outdoorlivingconcepts.net) | Website repository; no README content retrieved. | Exclude. |
| [1password-teams-open-source](https://github.com/PeculiarVentures/1password-teams-open-source) | Open-source project listing for 1Password program. | Exclude. |
| [rollem](https://github.com/PeculiarVentures/rollem) | Legacy helper to run multiple Rollup builds. | Exclude; use maintained build tooling. |
| [DefinitelyTyped](https://github.com/PeculiarVentures/DefinitelyTyped) | Fork of TypeScript type definitions repository. | Reference only; not a runtime library. |
| [tmp-afa3](https://github.com/PeculiarVentures/tmp-afa3) | Temporary repository with minimal README. | Exclude pending meaningful source purpose. |

## Architecture placement and portability rules

CrossJS normative layers remain `env -> compat -> foundation -> domain -> interoperability -> ecosystems`, plus layerless `shared` which has no layer dependencies.

- **shared:** small pure, host-independent primitives only: byte equality/search, bounded integer arithmetic helpers, encoding helpers and generic collection helpers. Keep it small; don't turn it into a dumping ground for protocol or format code.
- **foundation:** canonical byte buffers, memory/view ownership, safe integer/BigInt rules, dtype/validation/error primitives and resource lifecycle. ByteStream's cursor abstractions may inform contracts, but a general stream API should be designed with existing CrossJS memory/stream contracts.
- **domain:** document/text/vision semantics only when CrossJS deliberately owns those domains. PDF syntax, font file tables, ASN.1, X.509 and APDU wire encodings are not domain semantics.
- **interoperability:** ASN.1 BER/DER, X.509/PKI, CMS/CAdES, PDF, font formats, JSON Schema, XMLDSIG/XAdES, SSH certificates, JOSE, ACME, COSE/CBOR/CEF, Protobuf, PIV/SCP/CTAP and barcode formats.
- **compat:** public familiar API surfaces such as WebCrypto, Node crypto-compatible facade, PKCS#11 API facade, or target library compatibility entrypoints. Compatibility facades must not own native providers.
- **env:** Node crypto, browser WebCrypto, native OpenSSL/BoringSSL if separately qualified, PKCS#11 shared-library loading, PC/SC, HID, smart-card readers, Fortify local service, WebGL/WebGPU, platform keystores and native binaries.
- **ecosystems:** workflow-level integration profiles and adapters that compose the lower-level contracts, not duplicated primitives.

## Pure JavaScript, WASM and native provider feasibility

| Capability | Pure JS baseline | WASM | Browser API / native provider | Recommendation |
|---|---|---|---|---|
| Byte/bit streams and codecs | Excellent | Optional for throughput | Not needed | Pure JS first |
| TrueType parsing/subsetting | Feasible | Optional for shaping/rasterization throughput | Browser font APIs may render but do not expose all editable tables | JS parser/writer; optional WASM kernels |
| PDF parsing/editing | Feasible but large engineering scope | Useful for mature native parsers, but size/ABI costs | Browser PDF rendering APIs limited; canvas/font integration needed | Independent staged JS implementation; renderer optional |
| JSON Schema validation | Excellent | Usually unnecessary | Not needed | Pure JS |
| ASN.1 BER/DER | Feasible | Optional | Not needed | Pure JS reference and parser |
| X.509/CMS/XML signatures | Feasible for formats and validation logic | Optional crypto/large-number acceleration | WebCrypto/Node crypto for private-key operations | JS protocol layer + platform crypto |
| Cryptographic primitives | Technically feasible, security hard | Not automatically safer; constant-time constraints | WebCrypto / Node crypto preferred | Provider interface; audited native/host implementations |
| PKCS#11/HSM/smart cards | No direct browser access to local native modules | WASM cannot directly load host PKCS#11 modules | Native Node addon, PC/SC, local agent or remote service | Optional env provider |
| Computer vision | Feasible for many kernels | Good CPU SIMD candidate | WebGPU/WebGL for throughput | JS baseline + measured WASM/WebGPU |
| ACME/JOSE/CEF protocols | Feasible | Not required | Network/crypto APIs | Pure JS interoperability |
| PIV/SCP/FIDO wire protocol | Feasible | Not required | USB/NFC/BLE/PCSC provider required for physical devices | JS protocol + optional env transport |

**Important crypto rule:** WASM does not make an unaudited cryptographic implementation safe or constant-time. CrossJS should not invent cryptography for convenience. Use WebCrypto/Node crypto where possible, expose capability and algorithm availability explicitly, and require independent cryptographic review plus vectors before any custom primitive can ship.

## Licensing, dependency and provenance findings

- Confirmed licenses from selected repository files/manifests: Font.js BSD-3-Clause; ByteStream.js BSD-3-Clause; PKI.js and ASN1.js BSD-3-Clause; @peculiar/json-schema MIT; @peculiar/utils MIT; x509 MIT; xmldsigjs MIT; SSH MIT; GammaCV MIT; asmcrypto.js MIT; pdf AGPL-3.0; acme-ts AGPL-3.0; Fortify AGPL-3.0; CEF BSD-3-Clause.
- GitHub repository metadata showed `NOASSERTION` for several repos even when the visible LICENSE file contained BSD-style terms (e.g. PKI.js, ASN1.js, ByteStream.js, acme-ts). Use the actual checked-in LICENSE and package manifests, not the metadata badge alone; reconcile discrepancies before reuse.
- The PDF monorepo and ACME TypeScript monorepo are AGPL-3.0. This document recommends no source reuse from them without an explicit legal review and deliberate licensing decision. Standards-based independent implementations remain possible.
- The package manifests for modern Font.js, ASN1.js and PKI.js show direct @peculiar/utils dependency; PKI.js also depends on @noble/hashes and bytestreamjs. CrossJS's production rule requires internalizing every JS dependency that is used, with its own license/provenance record.
- ESM packaging and modern Node engine ranges are not evidence of browser support. Verify package exports, browser bundling, globals, WebCrypto requirements and Node-only APIs separately.
- Source code reuse requires per-file provenance, generated-code status, third-party notices, exact upstream commit, license compatibility and test evidence. A permissive repository-level license does not automatically clear every bundled asset or dependency.

## Proposed implementation sequencing

1. **Binary primitives:** audit existing CrossJS buffer, DataView, stream and byte utilities; compare ByteStream.js and @peculiar/utils behavior; define contract tests before selective port.
2. **ASN.1 foundation for interoperability:** define BER/DER scope, parser limits and canonical encoding rules; build DER fixtures and differential tests. Add schema packages only for selected standards.
3. **Font formats:** decide whether font parsing/subsetting is in CrossJS product scope; if yes, define a bounded TrueType profile and table-by-table test fixtures. Keep text shaping and rasterization as separate capabilities.
4. **PDF capability study:** establish product use cases (inspect, create, edit, repair, render, sign, encrypt); decide scope separately. Build an independent minimal parser/serializer only after format contracts and licensing decision. Treat PDF signature verification as PKI interoperability.
5. **PKI/identity workflows:** use ASN.1 + WebCrypto provider contracts to implement X.509/CSR/CMS in bounded modules; add XMLDSIG, SSH, ACME, PIV, FIDO and attestation only as separately justified targets.
6. **Crypto/provider conformance:** create WebCrypto capability matrix, algorithm vectors, key import/export and failure behavior; test browser and Node providers. Hardware providers are optional integration qualification, not baseline requirements.
7. **CV:** benchmark existing CrossJS image/array kernels against selected GammaCV operations; only port kernels with demonstrated workflow demand and measurable benefit.
8. **CEF/other protocols:** pin protocol versions and test vectors before any format profile is promoted to an implementation milestone.

## Explicit non-goals and cautions

- No wholesale import of the PeculiarVentures monorepos.
- No production dependency on external JavaScript code.
- No automatic port of AGPL-licensed code.
- No assumption that WASM can access HSMs, OS certificate stores, PC/SC, USB, BLE or PKCS#11 directly.
- No custom cryptography promoted without independent review.
- No blanket claim of PDF, font, PKI, XMLDSIG or smart-card parity.
- No copying of generated/vendor code before provenance and license review.
- No commitment to implement every one of the 79 repositories; demos and product sites are not library targets.

## Primary sources

Each repository link in the census points to the source repository. Key detailed source pages:
- [Font.js README](https://github.com/PeculiarVentures/Font.js/blob/master/README.md), [Font.js LICENSE](https://github.com/PeculiarVentures/Font.js/blob/master/LICENSE), [Font.js package.json](https://github.com/PeculiarVentures/Font.js/blob/master/package.json)
- [ByteStream.js README](https://github.com/PeculiarVentures/ByteStream.js/blob/master/README.md), [package.json](https://github.com/PeculiarVentures/ByteStream.js/blob/master/package.json), [LICENSE](https://github.com/PeculiarVentures/ByteStream.js/blob/master/LICENSE)
- [PDF monorepo README](https://github.com/PeculiarVentures/pdf/blob/main/README.md), [LICENSE](https://github.com/PeculiarVentures/pdf/blob/main/LICENSE), [core package](https://github.com/PeculiarVentures/pdf/blob/main/packages/core/README.md), [doc package](https://github.com/PeculiarVentures/pdf/blob/main/packages/doc/README.md), [font package](https://github.com/PeculiarVentures/pdf/blob/main/packages/font/README.md), [repair package](https://github.com/PeculiarVentures/pdf/blob/main/packages/repair/README.md)
- [JSON schema README](https://github.com/PeculiarVentures/json-schema/blob/master/README.md), [LICENSE](https://github.com/PeculiarVentures/json-schema/blob/master/LICENSE)
- [ASN1.js README](https://github.com/PeculiarVentures/ASN1.js/blob/master/README.md), [PKI.js README](https://github.com/PeculiarVentures/PKI.js/blob/master/README.md), [x509 README](https://github.com/PeculiarVentures/x509/blob/master/README.md)
- [WebCrypto README](https://github.com/PeculiarVentures/webcrypto/blob/master/README.md), [asmcrypto.js README](https://github.com/PeculiarVentures/asmcrypto.js/blob/master/README.md)
- [XMLDSIG monorepo README](https://github.com/PeculiarVentures/xmldsigjs/blob/master/README.md), [SSH README](https://github.com/PeculiarVentures/ssh/blob/main/README.md), [ACME README](https://github.com/PeculiarVentures/acme-ts/blob/master/README.md)
- [GammaCV README](https://github.com/PeculiarVentures/GammaCV/blob/master/README.md), [CEF README](https://github.com/PeculiarVentures/cef/blob/main/README.md), [attestation README](https://github.com/PeculiarVentures/attestation/blob/main/README.md)
- [Graphene README](https://github.com/PeculiarVentures/graphene/blob/master/README.md), [webcrypto-local README](https://github.com/PeculiarVentures/webcrypto-local/blob/master/README.md), [Fortify releases README](https://github.com/PeculiarVentures/fortify-releases/blob/main/README.md)
