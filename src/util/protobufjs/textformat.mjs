import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const textformat = require('./textformat.cjs');
export default textformat;
export { textformat };
