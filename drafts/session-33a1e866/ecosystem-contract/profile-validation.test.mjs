import assert from 'node:assert/strict';
import test from 'node:test';
import { validateProfile } from './profile-validation.mjs';

function makeProfile() {
  const platform = {
    runtime: 'node',
    runtimeVersion: '22.0.0',
    moduleFormat: 'esm'
  };
  const fixture = {
    id: 'input-1',
    uri: 'fixtures/input.json',
    mediaType: 'application/json',
    digest: `sha256:${'a'.repeat(64)}`
  };
  const testCase = {
    id: 'case-1',
    purpose: 'Verify the selected public operation.',
    inputs: [fixture],
    calls: [{ kind: 'call', target: 'subject', member: 'select', args: [] }],
    expected: { kind: 'return', value: { kind: 'json', value: 1 }, effects: [] },
    comparison: { kind: 'exact' }
  };
  const evidence = kind => ({
    kind,
    uri: `evidence/${kind}.json`,
    observedAt: '2027-01-01',
    targetVersion: '1.2.3',
    platform: { ...platform },
    reproduction: 'Run the profile conformance fixture.'
  });
  return {
    schemaVersion: 1,
    id: 'example-profile',
    name: 'Example profile',
    kind: 'library-api',
    upstream: {
      homepage: 'https://example.test',
      apiReference: 'https://example.test/api'
    },
    baseline: {
      version: '1.2.3',
      capturedAt: '2027-01-01',
      versionPolicy: 'Pin exact version.'
    },
    status: 'draft',
    scope: { included: ['select'], excluded: [] },
    platforms: [platform],
    components: [{
      id: 'component-1',
      externalSurface: 'Example.select',
      crossjsSurface: 'crossjs.select',
      layer: {
        owner: 'ecosystems',
        dependsOn: ['domain'],
        sameLayerDependencies: [],
        usesShared: false
      },
      semanticOwner: 'domain selection contract',
      boundary: 'direct-facade',
      conversionCosts: [],
      apiMappings: [{
        upstreamSymbol: 'Example.select',
        upstreamTypeReference: 'SelectOptions',
        crossjsSymbol: 'crossjs.select',
        crossjsTypeReference: 'CrossJSSelectOptions',
        mapping: 'direct-facade',
        claimIds: ['claim-1'],
        conformanceCaseIds: ['case-1']
      }]
    }],
    claims: [{
      id: 'claim-1',
      topic: 'behavior',
      status: 'MUST_MATCH',
      sourceClass: 'differential-experiment',
      verification: 'differentially-verified',
      statement: 'Selection returns the matching value.',
      ownerComponent: 'component-1',
      evidence: [evidence('black-box-run'), evidence('crossjs-test')],
      cases: [testCase]
    }],
    implementation: { mode: 'clean-room', rationale: 'Independent implementation.' }
  };
}

test('validates a profile with evidence-backed claims and API traceability', () => {
  const profile = makeProfile();
  assert.equal(validateProfile(profile), profile);
});

test('keeps required compatibility separate from completed verification', () => {
  const profile = makeProfile();
  profile.claims[0].verification = 'not-tested';
  profile.claims[0].evidence = [];
  profile.claims[0].cases = [];
  profile.components[0].apiMappings = [];
  assert.equal(validateProfile(profile), profile);
});

test('requires both reference and CrossJS evidence for differential verification', () => {
  const profile = makeProfile();
  profile.claims[0].evidence = [profile.claims[0].evidence[0]];
  assert.throws(
    () => validateProfile(profile),
    /differentially-verified requires black-box-run and crossjs-test evidence/
  );
});

test('pins behavioral evidence to the profile version and platform', () => {
  const wrongVersion = makeProfile();
  wrongVersion.claims[0].evidence[0].targetVersion = '1.2.2';
  assert.throws(() => validateProfile(wrongVersion), /does not match the pinned profile baseline/);

  const wrongPlatform = makeProfile();
  wrongPlatform.claims[0].evidence[0].platform.runtimeVersion = '20.0.0';
  assert.throws(() => validateProfile(wrongPlatform), /outside the profile platform matrix/);
});

test('rejects malformed nested observations, effects, and captured values', () => {
  const missingReturnValue = makeProfile();
  delete missingReturnValue.claims[0].cases[0].expected.value;
  assert.throws(
    () => validateProfile(missingReturnValue),
    /expected.value is required for return observations/
  );

  const missingThrownError = makeProfile();
  missingThrownError.claims[0].cases[0].expected = { kind: 'throw', effects: [] };
  assert.throws(
    () => validateProfile(missingThrownError),
    /expected.error is required for throw observations/
  );

  const invalidCapturedValue = makeProfile();
  invalidCapturedValue.claims[0].cases[0].calls[0].args = [{ kind: 'unknown' }];
  assert.throws(
    () => validateProfile(invalidCapturedValue),
    /args\[0\]\.kind is not a supported captured value/
  );

  const invalidEffect = makeProfile();
  invalidEffect.claims[0].cases[0].expected.effects = [{ kind: 'io' }];
  assert.throws(
    () => validateProfile(invalidEffect),
    /description must be a non-empty string/
  );

  const nonJsonNumber = makeProfile();
  nonJsonNumber.claims[0].cases[0].expected.value = { kind: 'json', value: Number.NaN };
  assert.throws(
    () => validateProfile(nonJsonNumber),
    /expected.value.value must be an object/
  );
});

test('requires claim source classes to match their evidence kinds', () => {
  const profile = makeProfile();
  profile.claims[0].sourceClass = 'official-documentation';
  assert.throws(() => validateProfile(profile), /sourceClass requires official-doc evidence/);
});

test('requires benchmark evidence for verified performance claims', () => {
  const profile = makeProfile();
  profile.claims[0].topic = 'performance';
  assert.throws(() => validateProfile(profile), /verified performance claims require benchmark evidence/);
});

test('rejects references to unknown claims and unrelated conformance cases', () => {
  const unknownClaim = makeProfile();
  unknownClaim.components[0].apiMappings[0].claimIds = ['missing'];
  assert.throws(() => validateProfile(unknownClaim), /references unknown claim/);

  const unrelatedCase = makeProfile();
  unrelatedCase.claims.push({
    ...unrelatedCase.claims[0],
    id: 'claim-2',
    status: 'UNVERIFIED',
    verification: 'not-tested',
    evidence: [],
    cases: [{ ...unrelatedCase.claims[0].cases[0], id: 'case-2' }]
  });
  unrelatedCase.components[0].apiMappings[0].conformanceCaseIds = ['case-2'];
  assert.throws(() => validateProfile(unrelatedCase), /is not attached to one of its claims/);
});

test('requires unsupported API mappings to explain the exclusion', () => {
  const profile = makeProfile();
  const mapping = profile.components[0].apiMappings[0];
  delete mapping.crossjsSymbol;
  mapping.mapping = 'unsupported';
  assert.throws(() => validateProfile(profile), /reason must be a non-empty string/);
});

test('requires supported API mappings to identify CrossJS type references', () => {
  const profile = makeProfile();
  delete profile.components[0].apiMappings[0].crossjsTypeReference;
  assert.throws(() => validateProfile(profile), /crossjsTypeReference must be a non-empty string/);
});

test('rejects upward and cyclic same-layer dependencies', () => {
  const upward = makeProfile();
  upward.components[0].layer.owner = 'domain';
  upward.components[0].layer.dependsOn = ['interoperability'];
  assert.throws(() => validateProfile(upward), /upward or unknown dependency/);

  const cycle = makeProfile();
  cycle.components.push({
    ...cycle.components[0],
    id: 'component-2',
    layer: {
      owner: 'ecosystems',
      dependsOn: [],
      sameLayerDependencies: ['component-1'],
      usesShared: false
    },
    apiMappings: []
  });
  cycle.components[0].layer.sameLayerDependencies = ['component-2'];
  assert.throws(() => validateProfile(cycle), /Same-layer dependency cycle/);
});

test('requires license, provenance, notices, and integrity for reused source', () => {
  const profile = makeProfile();
  const evidence = profile.claims[0].evidence[0];
  profile.implementation = {
    mode: 'hybrid',
    rationale: 'Reuse only a permitted isolated component.',
    reused: [{
      upstream: 'example',
      versionOrCommit: '1.2.3',
      sourceFiles: ['src/example.js'],
      copiedFiles: ['src/internal/example.js'],
      licenseId: 'MIT',
      licenseEvidence: { ...evidence, kind: 'license-review' },
      provenanceEvidence: { ...evidence, kind: 'source-review' },
      noticeFiles: ['NOTICE'],
      integrity: {
        source: `sha256:${'b'.repeat(64)}`,
        copiedResult: `sha256:${'c'.repeat(64)}`
      },
      architecturalFit: 'Fits the owning layer.',
      layer: 'domain'
    }],
    cleanRoomComponents: ['adapter']
  };
  assert.equal(validateProfile(profile), profile);

  profile.implementation.reused[0].integrity.copiedResult = 'sha256:invalid';
  assert.throws(() => validateProfile(profile), /copiedResult must be a SHA-256 digest/);

  profile.implementation.reused[0].integrity.copiedResult = `sha256:${'c'.repeat(64)}`;
  profile.implementation.reused[0].provenanceEvidence.kind = 'crossjs-test';
  assert.throws(() => validateProfile(profile), /provenanceEvidence must use source-review evidence/);
});
