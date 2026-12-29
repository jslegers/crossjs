/** Opt-in access to the vendored core-js bundle. install() is async in ES modules. */
export const version = '3.51.0';
export async function install() {
  await import('./vendor/minified.js');
  return globalThis;
}
export default { install, version };
