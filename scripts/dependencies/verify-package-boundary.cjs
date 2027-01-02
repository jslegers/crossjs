'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const INTERNALIZED_REALDOM_ENTRY = 'src/web/vendor/@webqit/realdom/src/index.js';

function run(command, args, options) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    ...options
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error([
      command + ' ' + args.join(' ') + ' failed with status ' + result.status,
      result.stdout || '',
      result.stderr || ''
    ].join('\n'));
  }
  return result;
}

function parsePackMetadata(stdout) {
  for (let start = stdout.indexOf('['); start !== -1; start = stdout.indexOf('[', start + 1)) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let index = start; index < stdout.length; index += 1) {
      const character = stdout[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (character === '\\') escaped = true;
        else if (character === '"') inString = false;
        continue;
      }
      if (character === '"') inString = true;
      else if (character === '[') depth += 1;
      else if (character === ']') {
        depth -= 1;
        if (depth === 0) {
          try {
            const parsed = JSON.parse(stdout.slice(start, index + 1));
            if (Array.isArray(parsed) && parsed[0] &&
                typeof parsed[0].filename === 'string' && Array.isArray(parsed[0].files)) {
              return parsed[0];
            }
          } catch {
            // Continue looking for the npm JSON payload after lifecycle output.
          }
          break;
        }
      }
    }
  }
  throw new Error('npm pack --json did not emit a package file inventory. Output tail:\n' + stdout.slice(-4000));
}

function verifyPackageBoundary(root = path.resolve(__dirname, '../..')) {
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-package-boundary-'));
  const packDirectory = path.join(temporaryRoot, 'pack');
  const consumerDirectory = path.join(temporaryRoot, 'consumer');
  fs.mkdirSync(packDirectory, { recursive: true });
  fs.mkdirSync(consumerDirectory, { recursive: true });

  try {
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const pack = run(npm, ['pack', '--json', '--pack-destination', packDirectory], {
      cwd: root,
      timeout: 600000,
      shell: process.platform === 'win32'
    });
    const metadata = parsePackMetadata(pack.stdout);
    const filePaths = metadata.files.map(file => file.path).sort();
    const topLevelVendorFiles = filePaths.filter(file =>
      file === 'vendor' || file.startsWith('vendor/')
    );
    const internalizedRealDomIncluded = filePaths.includes(INTERNALIZED_REALDOM_ENTRY);

    if (topLevelVendorFiles.length) {
      throw new Error('Top-level vendor staging leaked into the npm tarball: ' +
        topLevelVendorFiles.slice(0, 40).join(', '));
    }
    if (!internalizedRealDomIncluded) {
      throw new Error('Source-internalized RealDOM entry is absent from the npm tarball: ' +
        INTERNALIZED_REALDOM_ENTRY);
    }

    const tarballPath = path.join(packDirectory, metadata.filename);
    if (!fs.existsSync(tarballPath)) throw new Error('npm pack did not create ' + metadata.filename);
    const tarballBytes = fs.readFileSync(tarballPath);
    const sha256 = crypto.createHash('sha256').update(tarballBytes).digest('hex');

    fs.writeFileSync(path.join(consumerDirectory, 'package.json'), JSON.stringify({
      name: 'crossjs-package-boundary-consumer',
      version: '1.0.0',
      private: true,
      type: 'module'
    }, null, 2) + '\n');

    const install = run(npm, [
      'install', '--ignore-scripts', '--no-audit', '--no-fund', '--no-save', tarballPath
    ], {
      cwd: consumerDirectory,
      timeout: 180000,
      shell: process.platform === 'win32'
    });

    const cjsSource = [
      "const assert = require('node:assert/strict');",
      "const api = require('crossjs');",
      "const util = require('crossjs/util/string');",
      "assert.equal(typeof api.version, 'string');",
      "assert.equal(typeof util.slugify, 'function');",
      "process.stdout.write(JSON.stringify({ version: api.version, cjsRoot: true, cjsUtil: true }));"
    ].join('\n');
    const cjs = run(process.execPath, ['-e', cjsSource], {
      cwd: consumerDirectory,
      timeout: 30000
    });

    const esmSource = [
      "import assert from 'node:assert/strict';",
      "import * as api from 'crossjs';",
      "import { slugify } from 'crossjs/util/string';",
      "assert.equal(typeof api.version, 'string');",
      "assert.equal(typeof api.default.version, 'string');",
      "assert.equal(typeof slugify, 'function');",
      "process.stdout.write(JSON.stringify({ version: api.version, esmRoot: true, esmUtil: true }));"
    ].join('\n');
    const esm = run(process.execPath, ['--input-type=module', '-e', esmSource], {
      cwd: consumerDirectory,
      timeout: 30000
    });

    return {
      schemaVersion: 1,
      verified: true,
      method: 'npm pack --json with normal prepack lifecycle; npm install from the resulting tarball with consumer lifecycle scripts disabled',
      packageName: metadata.name,
      packageVersion: metadata.version,
      tarball: metadata.filename,
      tarballSize: fs.statSync(tarballPath).size,
      tarballSha256: sha256,
      fileCount: filePaths.length,
      topLevelVendorIncluded: false,
      topLevelVendorFileCount: topLevelVendorFiles.length,
      internalizedRealDomEntry: INTERNALIZED_REALDOM_ENTRY,
      internalizedRealDomIncluded,
      consumerInstall: {
        succeeded: true,
        cjsRoot: true,
        cjsUtilSubpath: true,
        esmRoot: true,
        esmUtilSubpath: true
      },
      consumerOutput: {
        commonjs: cjs.stdout.trim(),
        esm: esm.stdout.trim()
      },
      lifecycle: {
        prepackExecuted: true,
        consumerInstallScriptsDisabled: true
      }
    };
  } finally {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

if (require.main === module) {
  const evidence = verifyPackageBoundary();
  process.stdout.write(JSON.stringify(evidence, null, 2) + '\n');
}

module.exports = { verifyPackageBoundary, parsePackMetadata };
