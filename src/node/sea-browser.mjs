function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function isSea() { throw unavailable('sea.isSea'); }
export function getAsset() { throw unavailable('sea.getAsset'); }
export function getAssetAsBlob() { throw unavailable('sea.getAssetAsBlob'); }
export function getRawAsset() { throw unavailable('sea.getRawAsset'); }
export function getAssetKeys() { throw unavailable('sea.getAssetKeys'); }
export function getAssetNames() { throw unavailable('sea.getAssetNames'); }
const api = { isSea, getAsset, getAssetAsBlob, getRawAsset, getAssetKeys, getAssetNames };
export default api;
