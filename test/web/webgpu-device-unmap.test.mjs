import test from 'node:test';
import assert from 'node:assert/strict';
import { installDeviceUnmapPatch } from '../../src/web/webgpu/device-unmap.mjs';

function createDeviceClass() {
  class GPUDevice {
    constructor() {
      this.created = [];
      this.destroyCalls = [];
    }
    createBuffer(descriptor) {
      const buffer = {
        descriptor,
        mapState: 'mapped',
        unmaps: 0,
        unmap() { this.unmaps++; this.mapState = 'unmapped'; }
      };
      this.created.push(buffer);
      return buffer;
    }
    destroy(reason) {
      this.destroyCalls.push(reason);
      return this;
    }
  }
  return GPUDevice;
}

test('device destroy unmaps all live mapped buffers before delegating', () => {
  const GPUDevice = createDeviceClass();
  assert.equal(installDeviceUnmapPatch(GPUDevice), true);
  const device = new GPUDevice();
  const first = device.createBuffer({ size: 16 });
  const second = device.createBuffer({ size: 32 });
  const destroyed = device.destroy('shutdown');

  assert.equal(first.unmaps, 1);
  assert.equal(second.unmaps, 1);
  assert.equal(destroyed, device);
  assert.deepEqual(device.destroyCalls, ['shutdown']);
});

test('device destroy skips buffers already unmapped or destroyed', () => {
  const GPUDevice = createDeviceClass();
  installDeviceUnmapPatch(GPUDevice);
  const device = new GPUDevice();
  const buffer = device.createBuffer({ size: 8 });
  buffer.mapState = 'unmapped';

  device.destroy();
  assert.equal(buffer.unmaps, 0);
  assert.equal(device.destroyCalls.length, 1);
});

test('a buffer unmap exception does not block device destruction', () => {
  const GPUDevice = createDeviceClass();
  installDeviceUnmapPatch(GPUDevice);
  const device = new GPUDevice();
  const buffer = device.createBuffer({ size: 8 });
  buffer.unmap = () => { throw new Error('buffer already detached'); };

  assert.equal(device.destroy('still-destroy'), device);
  assert.deepEqual(device.destroyCalls, ['still-destroy']);
});

test('patching is idempotent and leaves incompatible prototypes untouched', () => {
  const GPUDevice = createDeviceClass();
  assert.equal(installDeviceUnmapPatch(GPUDevice), true);
  const patchedCreate = GPUDevice.prototype.createBuffer;
  assert.equal(installDeviceUnmapPatch(GPUDevice), false);
  assert.equal(GPUDevice.prototype.createBuffer, patchedCreate);

  assert.equal(installDeviceUnmapPatch(null), false);
  assert.equal(installDeviceUnmapPatch(class Incomplete {}), false);
  assert.equal(installDeviceUnmapPatch(class NoCreate { destroy() {} }), false);
});
