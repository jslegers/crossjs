import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const descriptor = require('./descriptor.cjs');
export default descriptor;
export { descriptor };
