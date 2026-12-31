// Node-only ESM facade over the canonical CommonJS bigeasy namespace.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const bigeasy = require('./index.cjs');

export default bigeasy;
export const {
    amalgamate, ascension, avenue, bTree, constrain, designate, dilute, eject,
    extant, fracture, hashFnv, homogenize, interrupt, journalist, keyify,
    magazine, memento, mvcc, operation, perhaps, reciprocate, rescue, riffle,
    satiate, semblance, sequester, skip, splice, transcript, turnstile, twiddle,
    verbatim, vivifyer, whittle, writeahead,
    Destructible, destructible, List, nop, sprintfJs, stacktraceParser,
    location, identifier
} = bigeasy;
