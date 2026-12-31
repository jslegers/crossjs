// Node-only ESM entrypoint for the internalized Destructible utility.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Destructible = require('./destructible.cjs');
export default Destructible;
export { Destructible };
