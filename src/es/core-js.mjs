/**
 * Opt-in access to the vendored core-js 3.51.0 /es bundle (MIT).
 * The bundle patches the current global realm; it cannot target an arbitrary
 * object passed as CrossJS's custom global.
 */
export const version = '3.51.0';
export function detect(target = globalThis) {
  return !!target['__core-js_shared__'];
}
export async function install(target = globalThis) {
  if (target !== globalThis) {
    throw new TypeError('core-js bundle can only install into the current globalThis realm');
  }
  await import('./vendor/core-js/core-js.js');
  return globalThis;
}
export default { detect, install, version };
