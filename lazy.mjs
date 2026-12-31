import { createFeatureRuntime, registry } from './src/util/runtime/feature-loader.mjs';
const runtime = createFeatureRuntime();
export { registry };
export async function loadFeature(feature) {
  const loaded = await runtime.loadFeature(feature);
  return loaded && loaded.default !== undefined ? loaded.default : loaded;
}
export async function loadFeatures(features) {
  return Promise.all(features.map(loadFeature));
}
export const installFeature = runtime.installFeature;
export const featureStatus = runtime.featureStatus;
export default { registry, loadFeature, loadFeatures, installFeature, featureStatus };
