/**
 * Compatibility entry for the former Web core-js bundle.
 * ECMAScript polyfills live in the ES domain; Web APIs use CrossJS's own modules.
 */
import core from "../es/core-js.mjs";
export const version = core.version;
export const detect = core.detect;
export async function install(target = globalThis) {
  await core.install(target);
  return globalThis;
}
export default { detect, install, version };
