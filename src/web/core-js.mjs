/**
 * Compatibility entry for the former Web core-js bundle.
 * ECMAScript polyfills live in the ES domain; Web APIs use CrossJS's own modules.
 */
import core from "../es/core-js.mjs";
export const version = core.version;
export async function install() {
  await core.install();
  return globalThis;
}
export default { install, version };
