'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SUPPORTED_TARGETS = Object.freeze({
  'darwin-universal': true,
  'linux-arm64': true,
  'linux-x64': true,
  'win32-arm64': true,
  'win32-x64': true
});

/**
 * Resolve the packaged Dawn addon for a Node platform.
 *
 * macOS uses the upstream universal binary. Other targets use their native
 * Node platform/architecture pair. The binary and any adjacent runtime DLLs
 * must be shipped together under binaries/webgpu/dist/.
 *
 * @param {{platform?:string, arch?:string, directory?:string}} [options]
 * @returns {string}
 */
function resolveDawnBinary(options = {}) {
  const platform = options.platform || process.platform;
  const arch = platform === 'darwin' ? 'universal' : (options.arch || process.arch);
  const target = platform + '-' + arch;
  const directory = options.directory || path.join(__dirname, 'dist');

  if (!SUPPORTED_TARGETS[target]) {
    const error = new Error(
      'CrossJS WebGPU has no bundled Dawn binary for ' + target +
      '. Supported targets: ' + Object.keys(SUPPORTED_TARGETS).join(', ')
    );
    error.code = 'ERR_CROSSJS_WEBGPU_UNSUPPORTED_PLATFORM';
    throw error;
  }

  const binary = path.join(directory, target + '.dawn.node');
  if (!fs.existsSync(binary)) {
    const error = new Error(
      'CrossJS Dawn binary is missing for ' + target + ': ' + binary +
      '. Install a CrossJS distribution containing its native binaries.'
    );
    error.code = 'ERR_CROSSJS_WEBGPU_BINARY_MISSING';
    error.binaryPath = binary;
    throw error;
  }
  return binary;
}

/** Load the local Dawn native addon. Never performs network or package lookup. */
function loadDawnBinding(options) {
  return require(resolveDawnBinary(options));
}

module.exports = { resolveDawnBinary, loadDawnBinding, SUPPORTED_TARGETS };
