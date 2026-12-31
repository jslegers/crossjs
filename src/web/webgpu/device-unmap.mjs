/**
 * Patch Dawn's GPUDevice.destroy() to unmap still-mapped buffers first.
 *
 * Dawn's Node binding can otherwise leave mapped ArrayBuffers attached after
 * device destruction. Weak references avoid retaining buffers solely for this
 * cleanup bookkeeping.
 */
const kPatched = Symbol.for('webgpu.deviceDestroyUnmapsBuffers');

export function installDeviceUnmapPatch(GPUDevice) {
  const prototype = GPUDevice && GPUDevice.prototype;
  if (!prototype || prototype[kPatched]) return false;

  const createBuffer = prototype.createBuffer;
  const destroy = prototype.destroy;
  if (typeof createBuffer !== 'function' || typeof destroy !== 'function') {
    return false;
  }

  const deviceBuffers = new WeakMap();
  const collected = new FinalizationRegistry(({ buffers, ref }) => buffers.delete(ref));

  function trackBuffer(device, buffer) {
    let buffers = deviceBuffers.get(device);
    if (!buffers) {
      buffers = new Set();
      deviceBuffers.set(device, buffers);
    }
    const ref = new WeakRef(buffer);
    buffers.add(ref);
    collected.register(buffer, { buffers, ref });
  }

  function unmapBuffers(device) {
    const buffers = deviceBuffers.get(device);
    if (!buffers) return;
    for (const ref of buffers) {
      const buffer = ref.deref();
      if (buffer?.mapState === 'mapped') {
        try {
          buffer.unmap();
        } catch {
          // A faulty buffer must not prevent device destruction.
        }
      }
    }
    buffers.clear();
  }

  prototype.createBuffer = function (...args) {
    const buffer = createBuffer.apply(this, args);
    if (buffer && (typeof buffer === 'object' || typeof buffer === 'function')) {
      trackBuffer(this, buffer);
    }
    return buffer;
  };

  prototype.destroy = function (...args) {
    unmapBuffers(this);
    return destroy.apply(this, args);
  };

  Object.defineProperty(prototype, kPatched, { value: true });
  return true;
}
