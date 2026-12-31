import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const protojson = require('./protojson.cjs');
export default protojson;
export { protojson };
