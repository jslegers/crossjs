# WPT summary, CrossJS 1.0.0-rc.21

Chromium 159.0.8154.112, WPT `4378c3e713109490b461bad9999854726685d015`, `.any.js` files only, run one area at a time with a custom runner.
The counts are subtests. A file that crashes or times out in the harness reports fewer subtests, so totals differ between columns.

| Area | CrossJS passed | Native passed | CrossJS files with harness errors |
|---|---|---|---|
| AbortController | 34 / 35 | 35 / 35 | 0 |
| URL | 235 / 645 | 602 / 645 | 0 |
| Blob/File/FormData | 361 / 585 | 563 / 613 | 4 |
| Streams | 375 / 818 | 2478 / 2615 | 101 |
| Text encoding | 4179 / 12187 | 12156 / 12428 | 16 |

Not run: fetch (needs wptserve), `.html`/`.window.js`/worker files, Firefox, WebKit.
