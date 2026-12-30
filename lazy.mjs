import { createFeatureRuntime, registry } from './src/util/runtime/feature-loader.mjs';
const runtime = createFeatureRuntime();
export { registry };
export const loadFeature = runtime.loadFeature;
export const loadFeatures = runtime.loadFeatures;
export const installFeature = runtime.installFeature;
export const featureStatus = runtime.featureStatus;
export default { registry, loadFeature, loadFeatures, installFeature, featureStatus };
