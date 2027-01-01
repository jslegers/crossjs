'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const profilePath = path.join(__dirname, '../../conformance/earth/ecosystem-adapter-profiles.json');
const profiles = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

test('Earth adapter profiles cover the four declared ecosystems without claiming compatibility', () => {
  assert.equal(profiles.id, 'EARTH-ECOSYSTEM-ADAPTER-PROFILES-001');
  assert.equal(profiles.status, 'draft');
  assert.deepEqual(profiles.profiles.map(profile => profile.ecosystem).sort(),
    ['cesiumjs', 'luciad-fusion', 'luciad-lightspeed', 'luciad-ria']);
  for (const profile of profiles.profiles) {
    assert.equal(profile.compatibilityClaim, 'none');
    assert.equal(profile.profileStatus, 'draft');
    assert.ok(profile.mappings.length > 0);
    for (const mapping of profile.mappings) {
      assert.ok(['candidate', 'partial', 'verified', 'not-assessed', 'out-of-scope'].includes(mapping.readiness));
      assert.ok(mapping.evidence.every(item => item.evidenceStage === 'public-documentation'));
    }
  }
});

test('Luciad profiles enforce clean-room boundaries and Fusion remains data-delivery scoped', () => {
  for (const ecosystem of ['luciad-ria', 'luciad-lightspeed', 'luciad-fusion']) {
    const profile = profiles.profiles.find(item => item.ecosystem === ecosystem);
    assert.equal(profile.implementationPolicy, 'clean-room-public-api-only');
  }
  const fusion = profiles.profiles.find(item => item.ecosystem === 'luciad-fusion');
  for (const capability of ['camera-and-view', 'scene-and-layer-composition']) {
    assert.equal(fusion.mappings.find(item => item.capability === capability).readiness, 'out-of-scope');
  }
  const cesium = profiles.profiles.find(item => item.ecosystem === 'cesiumjs');
  assert.equal(cesium.implementationPolicy, 'license-permitted-reference');
});

test('Earth adapter profile types have a dedicated strict compiler entry point', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-adapter-profiles.cjs'), 'utf8');
  assert.match(script, /--strict/);
  assert.match(script, /ecosystem-adapter-profiles\.d\.ts/);
  assert.match(script, /ecosystem-adapter-profiles\.mts/);
});
