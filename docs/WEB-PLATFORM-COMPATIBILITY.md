# Web Platform compatibility inventory

> Generated from conformance/web-platform-inventory.json and compatibility.json. A mapped WPT suite is a test target, not evidence of passing conformance.

## Foundational Web APIs

| Feature | Priority | Registry status | Normative specification | Pinned WPT path |
|---|---|---|---|---|
| `web.abort-controller` | P0 | partial | [https://dom.spec.whatwg.org/#aborting-ongoing-activities](https://dom.spec.whatwg.org/#aborting-ongoing-activities) | `dom/abort` |
| `web.fetch` | P0 | partial | [https://fetch.spec.whatwg.org/](https://fetch.spec.whatwg.org/) | `fetch/api`, `fetch/api/abort`, `fetch/api/redirect`, `fetch/api/cors` |
| `web.streams` | P0 | partial | [https://streams.spec.whatwg.org/](https://streams.spec.whatwg.org/) | `streams` |
| `web.url` | P0 | partial | [https://url.spec.whatwg.org/](https://url.spec.whatwg.org/) | `url` |
| `web.blob` | P1 | partial | [https://w3c.github.io/FileAPI/](https://w3c.github.io/FileAPI/) | `FileAPI` |
| `web.form-data` | P1 | partial | [https://xhr.spec.whatwg.org/#interface-formdata](https://xhr.spec.whatwg.org/#interface-formdata) | `xhr/formdata` |
| `web.text-encoding` | P1 | partial | [https://encoding.spec.whatwg.org/](https://encoding.spec.whatwg.org/) | `encoding` |
| `web.structured-clone` | P1 | partial | [https://html.spec.whatwg.org/multipage/structured-data.html#structured-cloning](https://html.spec.whatwg.org/multipage/structured-data.html#structured-cloning) | `html/webappapis/structured-clone` |

## Current inventory totals

| Status | Features |
|---|---:|
| Implemented (implementation exists; not a blanket conformance claim) | 0 |
| Partial (deliberately limited surface) | 8 |
| Planned | 0 |
| **Total inventoried** | **8** |

## Priority policy

- **P0 — foundational:** cancellation, networking, streams and URL processing; these are widely used and form dependencies for other APIs.
- **P1 — broad modern compatibility:** binary data, forms, encoding and structured cloning.
- **P2 — specialized compatibility:** APIs with narrower adoption or significant host-specific dependencies.

Priorities determine audit order, not implementation status or conformance level.

## Conformance policy

- compatibility.json remains authoritative for implementation status and runtime feature metadata.
- This inventory is authoritative for normative Web Platform references, WPT paths and audit priority.
- WPT suites are pinned by conformance/suites.lock.json. Only actually executed tests may contribute evidence.
- Native and CrossJS-fallback results must be reported separately. A native pass does not establish fallback conformance.
- Skips, unsupported WPT globals, harness errors and unexecuted files remain visible; they are never counted as passing.
- API status stays partial until behavioral coverage supports a stronger claim. Host-native delegation is documented separately from CrossJS-owned fallback behavior.

## Implementation sequence

1. Validate the WPT harness and its native-versus-fallback isolation.
2. Establish baseline results for each inventoried API in Chromium, Firefox, WebKit and Edge.
3. Fix the highest-impact behavioral gaps, starting with Abort, Streams, Fetch and URL.
4. Expand Blob/File, FormData, Text Encoding and structured-clone behavior against their normative tests.
5. Regenerate this document and compatibility reports whenever canonical metadata changes.

## TypeScript declaration boundary

The foundational `crossjs/web/polyfills/*` subpaths (Text Encoding, Abort, Fetch, Streams, URL, Blob/File and FormData) have explicit module declarations and compile-time contract fixtures. Their declarations are resolved through the same conditional/wildcard package-export map used by consumers and are checked by `npm run test:types`. This is not a declaration-parity claim for every `crossjs/web/*` adapter or a claim of full WHATWG API parity; broader Web entry points remain separately scoped.
