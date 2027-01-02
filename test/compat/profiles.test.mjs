import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';

import compatibility, {
  profiles,
  getCompatibilityProfile,
  listCompatibilityProfiles,
  assessNodeVersion,
  supportsNodeSubpath
} from '../../src/compat/index.mjs';

const require = createRequire(import.meta.url);
const commonjs = require('../../src/compat/index.cjs');

test('compatibility profiles are explicit, immutable and shared by CJS/ESM', () => {
  assert.deepEqual(Object.keys(profiles), ['ecmascript', 'node', 'web']);
  assert.deepEqual(commonjs.profiles, profiles);
  assert.deepEqual(compatibility.profiles, profiles);
  assert.deepEqual(listCompatibilityProfiles(), Object.values(profiles));
  assert.deepEqual(commonjs.listCompatibilityProfiles(), listCompatibilityProfiles());
  assert.equal(Object.isFrozen(listCompatibilityProfiles()), true);
  assert.notStrictEqual(listCompatibilityProfiles(), listCompatibilityProfiles());

  for (const profile of Object.values(profiles)) {
    assert.equal(Object.isFrozen(profile), true);
    assert.equal(Object.isFrozen(profile.legacyFacade), true);
    assert.equal(Object.isFrozen(profile.legacyFacade.sourceRoots), true);
  }
  assert.strictEqual(getCompatibilityProfile('node'), profiles.node);
  assert.equal(getCompatibilityProfile('unknown'), null);
  assert.equal(commonjs.getCompatibilityProfile('unknown'), null);
});

test('ECMAScript profile separates language syntax from polyfillable built-ins', () => {
  assert.equal(profiles.ecmascript.layer, 'language');
  assert.equal(profiles.ecmascript.syntaxBaseline, 'ES2022');
  assert.equal(profiles.ecmascript.syntaxTranspilation, false);
  assert.equal(profiles.ecmascript.featureRegistry, 'compatibility.json');
  assert.equal(profiles.ecmascript.test262Commit, '3bdf15a6e251c469fea90cc613486b84272785a7');
});

test('Node profile reports minimum and tested major versions without host detection', () => {
  assert.equal(profiles.node.minimumVersion, '18.0.0');
  assert.deepEqual(profiles.node.testedMajorVersions, [18, 20, 22, 24]);
  assert.deepEqual(profiles.node.testedVersions, ['18.20.8', '20.20.2', '22.23.5', '24.22.3']);
  assert.deepEqual(profiles.ecmascript.testedNodeVersions, profiles.node.testedVersions);

  for (const version of ['18.20.8', '20.20.2', '22.23.5', '24.22.3']) {
    assert.equal(assessNodeVersion(version).status, 'verified');
    assert.equal(commonjs.assessNodeVersion(version).status, 'verified');
  }
  assert.deepEqual(assessNodeVersion('23.0.0'), {
    profileId: 'node',
    version: '23.0.0',
    minimumVersion: '18.0.0',
    supported: true,
    verified: false,
    status: 'supported-unverified'
  });
  assert.equal(assessNodeVersion('17.9.1').status, 'unsupported');
  assert.equal(assessNodeVersion('v22.1.0').version, '22.1.0');
  assert.throws(() => assessNodeVersion('22'), TypeError);
  assert.throws(() => assessNodeVersion('latest'), TypeError);
});

test('Node built-in availability is version-gated and unknown gates stay unknown', () => {
  assert.equal(supportsNodeSubpath('node:inspector/promises', '18.20.8'), false);
  assert.equal(supportsNodeSubpath('node:inspector/promises', '19.0.0'), true);
  assert.equal(supportsNodeSubpath('node:sea', '20.11.1'), false);
  assert.equal(supportsNodeSubpath('node:sea', '20.12.0'), true);
  assert.equal(supportsNodeSubpath('node:sqlite', '22.4.0'), false);
  assert.equal(supportsNodeSubpath('node:sqlite', '22.5.0'), true);
  assert.equal(supportsNodeSubpath('node:unknown', '24.0.0'), null);
  assert.throws(() => supportsNodeSubpath('node:sqlite', 'invalid'), TypeError);
  assert.equal(commonjs.supportsNodeSubpath('node:sqlite', '22.5.0'), true);
});

test('Web profile pins the browser test harness and WPT revision honestly', () => {
  assert.deepEqual(profiles.web.testedEngines, ['chromium', 'firefox', 'webkit', 'edge']);
  assert.deepEqual(profiles.web.browserHarness, { name: 'Playwright', version: '1.63.0' });
  assert.equal(profiles.web.wptCommit, '4378c3e713109490b461bad9999854726685d015');
  assert.equal(profiles.web.minimumBrowserVersion, null);
  assert.match(profiles.web.versionPolicy, /No evergreen minimum browser version is claimed/);
});

test('legacy ES, Node and Web package exports remain source-backed facades', () => {
  const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));

  function collectTargets(value, output = []) {
    if (typeof value === 'string') output.push(value);
    else if (value && typeof value === 'object') {
      for (const child of Object.values(value)) collectTargets(child, output);
    }
    return output;
  }

  for (const profile of Object.values(profiles)) {
    const prefix = profile.legacyFacade.publicPrefix;
    const entries = Object.entries(pkg.exports).filter(([key]) => key.startsWith(prefix));
    assert.ok(entries.length > 0, 'legacy namespace remains exported: ' + prefix);

    for (const [key, value] of entries) {
      const targets = collectTargets(value).filter(target => target.startsWith('./'));
      const runtimeTargets = targets.filter(target => !target.startsWith('./types/'));
      assert.ok(runtimeTargets.length > 0, key + ' has a runtime target');
      for (const target of runtimeTargets) {
        assert.ok(
          profile.legacyFacade.sourceRoots.some(root => target.startsWith('./' + root)),
          key + ' stays behind its source facade: ' + target
        );
        if (!target.includes('*')) {
          assert.equal(existsSync(new URL('../../' + target.slice(2), import.meta.url)), true, key + ' target exists: ' + target);
        }
      }
    }
  }
});

test('compatibility profiles do not inspect or import host mechanics', () => {
  for (const path of ['../../src/compat/index.cjs', '../../src/compat/index.mjs']) {
    const source = readFileSync(new URL(path, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /(?:from\s*|require\s*\()\s*['"]node:/, path + ' must not import Node builtins');
    assert.doesNotMatch(source, /\b(?:process|navigator|document|window)\s*(?:\.|\[)/, path + ' must not inspect ambient host globals');
  }
});
