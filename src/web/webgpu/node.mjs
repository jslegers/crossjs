/**
 * CrossJS Node WebGPU adapter.
 * Based on dawn-gpu/node-webgpu 0.6.2; loads only CrossJS's locally packaged
 * Dawn binary and applies the upstream GPUDevice buffer-unmapping fix.
 */
import { createRequire } from 'node:module';
import { installDeviceUnmapPatch } from './device-unmap.mjs';
const require = createRequire(import.meta.url);
const { loadDawnBinding } = require('../../../binaries/webgpu/index.cjs');
const { create, globals } = loadDawnBinding();

installDeviceUnmapPatch(globals.GPUDevice);

export { create, globals };
