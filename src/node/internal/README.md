# Node internal implementations

Private implementation sources shared by the public Node components live here.

- `mime.ts` implements the MIME type and parameter model used by `node:util`.
- `parse-args/` implements the `parseArgs` option tokenizer and parser used by `node:util`.
- `util-compat.ts` supplies reusable inspection, callback and type helpers composed by `node:util`.
- `deno-bootstrap.cjs` provides the small compatibility surface required by adapted upstream algorithms; it is not a Deno runtime.

Some algorithms are adapted from Deno and almostnode under their MIT licenses. Their notices are retained in `src/node/licenses/`. Edit the maintained sources here, then run `npm run generate`; do not edit generated CommonJS/ESM adapters by hand.
