import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const debug = require('./debug.cjs');
export default debug;
export const { unusedTypes, enable, disable } = debug;
