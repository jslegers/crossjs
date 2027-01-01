const layers = ['env', 'compat', 'foundation', 'domain', 'interoperability', 'ecosystems'];
const verificationStates = [
  'not-tested',
  'reference-observed',
  'crossjs-tested',
  'differentially-verified',
  'blocked'
];
const claimStatuses = [
  'MUST_MATCH',
  'DOCUMENTED_DIFFERENCE',
  'CROSSJS_EXTENSION',
  'UNSUPPORTED',
  'UNVERIFIED'
];
const sourceClasses = [
  'official-documentation',
  'upstream-source-observation',
  'differential-experiment',
  'independent-fixture',
  'crossjs-design-decision'
];
const evidenceForSourceClass = {
  'official-documentation': 'official-doc',
  'upstream-source-observation': 'source-review',
  'differential-experiment': 'black-box-run',
  'independent-fixture': 'reference-fixture',
  'crossjs-design-decision': 'design-decision'
};

function requireRecord(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${path} must be an object`);
  }
}

function requireText(value, path) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${path} must be a non-empty string`);
  }
}

function requireNonEmptyArray(value, path) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${path} must be a non-empty array`);
  }
}

function requireTextArray(value, path) {
  requireNonEmptyArray(value, path);
  value.forEach((item, index) => requireText(item, `${path}[${index}]`));
}

function validatePlatform(platform, path) {
  requireRecord(platform, path);
  requireText(platform.runtimeVersion, `${path}.runtimeVersion`);
  if (!['node', 'browser', 'worker', 'native', 'other'].includes(platform.runtime)) {
    throw new Error(`${path}.runtime is not supported`);
  }
  if (!['cjs', 'esm', 'both', 'not-applicable'].includes(platform.moduleFormat)) {
    throw new Error(`${path}.moduleFormat is not supported`);
  }
}

function validateFixture(fixture, path) {
  requireRecord(fixture, path);
  requireText(fixture.id, `${path}.id`);
  requireText(fixture.uri, `${path}.uri`);
  requireText(fixture.mediaType, `${path}.mediaType`);
  if (typeof fixture.digest !== 'string' || !/^sha256:[a-f\d]{64}$/i.test(fixture.digest)) {
    throw new Error(`${path}.digest must be a SHA-256 digest`);
  }
}

function requireUniqueIds(items, path) {
  const ids = new Set();
  for (const [index, item] of items.entries()) {
    requireRecord(item, `${path}[${index}]`);
    requireText(item.id, `${path}[${index}].id`);
    if (ids.has(item.id)) throw new Error(`${path} contains duplicate id: ${item.id}`);
    ids.add(item.id);
  }
  return ids;
}

function validateEvidence(evidence, path) {
  requireRecord(evidence, path);
  requireText(evidence.uri, `${path}.uri`);
  requireText(evidence.observedAt, `${path}.observedAt`);
  requireText(evidence.targetVersion, `${path}.targetVersion`);
  requireText(evidence.reproduction, `${path}.reproduction`);
  if (!['official-doc', 'black-box-run', 'reference-fixture', 'crossjs-test',
    'design-decision', 'source-review', 'license-review', 'benchmark'].includes(evidence.kind)) {
    throw new Error(`${path}.kind is not a supported evidence kind`);
  }
  validatePlatform(evidence.platform, `${path}.platform`);
  if (
    evidence.digest !== undefined &&
    (typeof evidence.digest !== 'string' || !/^sha256:[a-f\d]{64}$/i.test(evidence.digest))
  ) {
    throw new Error(`${path}.digest must be a SHA-256 digest`);
  }
}

function samePlatform(left, right) {
  return ['runtime', 'runtimeVersion', 'moduleFormat', 'os', 'architecture', 'provider']
    .every(key => left[key] === right[key]);
}

function validateProfileEvidenceScope(evidence, path, profile) {
  if (!['black-box-run', 'reference-fixture', 'crossjs-test', 'benchmark'].includes(evidence.kind)) {
    return;
  }
  if (evidence.targetVersion !== profile.baseline.version) {
    throw new Error(`${path}.targetVersion does not match the pinned profile baseline`);
  }
  if (!profile.platforms.some(platform => samePlatform(platform, evidence.platform))) {
    throw new Error(`${path}.platform is outside the profile platform matrix`);
  }
}

function validateJsonValue(value, path) {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  ) {
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => validateJsonValue(item, `${path}[${index}]`));
    return;
  }
  requireRecord(value, path);
  for (const [key, item] of Object.entries(value)) {
    validateJsonValue(item, `${path}.${key}`);
  }
}

function validateCapturedValue(value, path, profile) {
  requireRecord(value, path);
  if (value.kind === 'json') {
    validateJsonValue(value.value, `${path}.value`);
  } else if (value.kind === 'fixture') {
    validateFixture(value.fixture, `${path}.fixture`);
  } else if (value.kind === 'array') {
    requireText(value.dtype, `${path}.dtype`);
    if (!Array.isArray(value.shape) || value.shape.some(dimension => !Number.isInteger(dimension) || dimension < 0)) {
      throw new Error(`${path}.shape must contain non-negative integers`);
    }
    if (
      value.strides !== undefined &&
      (!Array.isArray(value.strides) || value.strides.some(stride => !Number.isInteger(stride)))
    ) {
      throw new Error(`${path}.strides must contain integers`);
    }
    if (value.offset !== undefined && (!Number.isInteger(value.offset) || value.offset < 0)) {
      throw new Error(`${path}.offset must be a non-negative integer`);
    }
    validateFixture(value.values, `${path}.values`);
  } else if (value.kind === 'opaque') {
    requireText(value.summary, `${path}.summary`);
    validateEvidence(value.evidence, `${path}.evidence`);
    validateProfileEvidenceScope(value.evidence, `${path}.evidence`, profile);
  } else {
    throw new Error(`${path}.kind is not a supported captured value`);
  }
}

function validateErrorObservation(error, path) {
  requireRecord(error, path);
  for (const field of ['name', 'code', 'messagePattern']) {
    if (error[field] !== undefined) requireText(error[field], `${path}.${field}`);
  }
  if (error.observableFields !== undefined) {
    requireRecord(error.observableFields, `${path}.observableFields`);
    for (const [key, value] of Object.entries(error.observableFields)) {
      validateJsonValue(value, `${path}.observableFields.${key}`);
    }
  }
}

function validateObservableEffect(effect, path) {
  requireRecord(effect, path);
  if (!['mutation', 'ordering', 'allocation', 'copy', 'transfer', 'resource', 'io', 'warning'].includes(effect.kind)) {
    throw new Error(`${path}.kind is not a supported observable effect`);
  }
  requireText(effect.description, `${path}.description`);
  if (effect.resultingFixture !== undefined) {
    validateFixture(effect.resultingFixture, `${path}.resultingFixture`);
  }
}

function validateInvocation(step, path, profile) {
  requireRecord(step, path);
  if (!['construct', 'call', 'await', 'iterate', 'dispose'].includes(step.kind)) {
    throw new Error(`${path}.kind is not a supported invocation step`);
  }
  requireText(step.target, `${path}.target`);
  if (step.kind === 'construct' || step.kind === 'call') {
    if (step.kind === 'call') requireText(step.member, `${path}.member`);
    if (!Array.isArray(step.args)) throw new Error(`${path}.args must be an array`);
    step.args.forEach((value, index) => validateCapturedValue(value, `${path}.args[${index}]`, profile));
    if (step.options !== undefined) {
      requireRecord(step.options, `${path}.options`);
      for (const [key, value] of Object.entries(step.options)) {
        validateCapturedValue(value, `${path}.options.${key}`, profile);
      }
    }
  }
  if (step.kind === 'iterate' && step.limit !== undefined && (!Number.isInteger(step.limit) || step.limit < 0)) {
    throw new Error(`${path}.limit must be a non-negative integer`);
  }
}

function validateCase(testCase, path, caseIds, profile) {
  requireRecord(testCase, path);
  requireText(testCase.id, `${path}.id`);
  if (caseIds.has(testCase.id)) throw new Error(`Duplicate conformance case id: ${testCase.id}`);
  requireText(testCase.purpose, `${path}.purpose`);
  requireNonEmptyArray(testCase.inputs, `${path}.inputs`);
  testCase.inputs.forEach((fixture, index) => validateFixture(fixture, `${path}.inputs[${index}]`));
  requireNonEmptyArray(testCase.calls, `${path}.calls`);
  testCase.calls.forEach((step, index) =>
    validateInvocation(step, `${path}.calls[${index}]`, profile)
  );
  requireRecord(testCase.expected, `${path}.expected`);
  if (!['return', 'throw'].includes(testCase.expected.kind)) {
    throw new Error(`${path}.expected.kind must be return or throw`);
  }
  if (!Array.isArray(testCase.expected.effects)) {
    throw new Error(`${path}.expected.effects must be an array`);
  }
  if (testCase.expected.kind === 'return') {
    if (!Object.hasOwn(testCase.expected, 'value')) {
      throw new Error(`${path}.expected.value is required for return observations`);
    }
    validateCapturedValue(testCase.expected.value, `${path}.expected.value`, profile);
  } else {
    if (!Object.hasOwn(testCase.expected, 'error')) {
      throw new Error(`${path}.expected.error is required for throw observations`);
    }
    validateErrorObservation(testCase.expected.error, `${path}.expected.error`);
  }
  testCase.expected.effects.forEach((effect, index) =>
    validateObservableEffect(effect, `${path}.expected.effects[${index}]`)
  );
  requireRecord(testCase.comparison, `${path}.comparison`);
  caseIds.add(testCase.id);

  if (testCase.comparison.kind === 'numeric') {
    for (const tolerance of ['absoluteTolerance', 'relativeTolerance']) {
      if (!Number.isFinite(testCase.comparison[tolerance]) || testCase.comparison[tolerance] < 0) {
        throw new Error(`${path}.comparison.${tolerance} must be a finite non-negative number`);
      }
    }
  } else if (testCase.comparison.kind === 'unordered') {
    requireText(testCase.comparison.stableKey, `${path}.comparison.stableKey`);
  } else if (testCase.comparison.kind === 'custom') {
    requireText(testCase.comparison.checker, `${path}.comparison.checker`);
    requireText(testCase.comparison.rationale, `${path}.comparison.rationale`);
  } else if (testCase.comparison.kind !== 'exact') {
    throw new Error(`${path}.comparison.kind is not supported`);
  }
}

function validateClaim(claim, path, componentIds, caseIds, profile) {
  requireRecord(claim, path);
  requireText(claim.statement, `${path}.statement`);
  if (!claimStatuses.includes(claim.status)) throw new Error(`${path}.status is not supported`);
  if (!verificationStates.includes(claim.verification)) {
    throw new Error(`${path}.verification is not supported`);
  }
  if (!sourceClasses.includes(claim.sourceClass)) {
    throw new Error(`${path}.sourceClass is not supported`);
  }
  if (!['api', 'behavior', 'semantics', 'interoperability', 'platform', 'runtime', 'lifecycle', 'performance'].includes(claim.topic)) {
    throw new Error(`${path}.topic is not supported`);
  }
  if (!componentIds.has(claim.ownerComponent)) {
    throw new Error(`${path}.ownerComponent does not identify a profile component`);
  }
  if (!Array.isArray(claim.evidence) || !Array.isArray(claim.cases)) {
    throw new Error(`${path}.evidence and cases must be arrays`);
  }
  claim.evidence.forEach((evidence, index) => validateEvidence(evidence, `${path}.evidence[${index}]`));
  claim.evidence.forEach((evidence, index) =>
    validateProfileEvidenceScope(evidence, `${path}.evidence[${index}]`, profile)
  );
  claim.cases.forEach((testCase, index) =>
    validateCase(testCase, `${path}.cases[${index}]`, caseIds, profile)
  );

  const requiredEvidenceKind = evidenceForSourceClass[claim.sourceClass];
  if (
    claim.evidence.length > 0 &&
    !claim.evidence.some(evidence => evidence.kind === requiredEvidenceKind)
  ) {
    throw new Error(`${path}.sourceClass requires ${requiredEvidenceKind} evidence`);
  }
  if (claim.status === 'DOCUMENTED_DIFFERENCE') {
    requireNonEmptyArray(claim.knownDifferences, `${path}.knownDifferences`);
  }
  if (claim.status === 'CROSSJS_EXTENSION' && claim.sourceClass !== 'crossjs-design-decision') {
    throw new Error(`${path} CROSSJS_EXTENSION requires crossjs-design-decision sourceClass`);
  }

  if (claim.status === 'UNVERIFIED') {
    if (!['not-tested', 'blocked'].includes(claim.verification)) {
      throw new Error(`${path} cannot verify a claim still marked UNVERIFIED`);
    }
    return;
  }

  if (claim.verification === 'not-tested' || claim.verification === 'blocked') return;

  requireNonEmptyArray(claim.evidence, `${path}.evidence`);
  requireNonEmptyArray(claim.cases, `${path}.cases`);
  const evidenceKinds = new Set(claim.evidence.map(evidence => evidence.kind));
  if (claim.topic === 'performance' && !evidenceKinds.has('benchmark')) {
    throw new Error(`${path} verified performance claims require benchmark evidence`);
  }
  if (claim.verification === 'reference-observed' && !evidenceKinds.has('black-box-run')) {
    throw new Error(`${path} reference-observed requires black-box-run evidence`);
  }
  if (claim.verification === 'crossjs-tested' && !evidenceKinds.has('crossjs-test')) {
    throw new Error(`${path} crossjs-tested requires crossjs-test evidence`);
  }
  if (
    claim.verification === 'differentially-verified' &&
    (!evidenceKinds.has('black-box-run') || !evidenceKinds.has('crossjs-test'))
  ) {
    throw new Error(`${path} differentially-verified requires black-box-run and crossjs-test evidence`);
  }
}

export function validateProfile(profile) {
  requireRecord(profile, 'profile');
  if (profile.schemaVersion !== 1) throw new Error('profile.schemaVersion must be 1');
  requireText(profile.id, 'profile.id');
  requireText(profile.name, 'profile.name');
  requireRecord(profile.upstream, 'profile.upstream');
  requireText(profile.upstream.homepage, 'profile.upstream.homepage');
  requireText(profile.upstream.apiReference, 'profile.upstream.apiReference');
  requireRecord(profile.baseline, 'profile.baseline');
  requireText(profile.baseline.version, 'profile.baseline.version');
  requireText(profile.baseline.capturedAt, 'profile.baseline.capturedAt');
  requireText(profile.baseline.versionPolicy, 'profile.baseline.versionPolicy');
  requireTextArray(profile.scope?.included, 'profile.scope.included');
  requireNonEmptyArray(profile.platforms, 'profile.platforms');
  requireNonEmptyArray(profile.components, 'profile.components');
  if (!Array.isArray(profile.claims)) throw new Error('profile.claims must be an array');
  if (!['library-api', 'framework-api', 'service-api'].includes(profile.kind)) {
    throw new Error('profile.kind is not supported');
  }
  if (!['candidate', 'draft', 'implemented-subset', 'deferred'].includes(profile.status)) {
    throw new Error('profile.status is not supported');
  }

  for (const [index, platform] of profile.platforms.entries()) {
    validatePlatform(platform, `profile.platforms[${index}]`);
  }

  const componentIds = requireUniqueIds(profile.components, 'profile.components');
  const claimIds = requireUniqueIds(profile.claims, 'profile.claims');
  const caseIds = new Set();
  const componentsById = new Map(profile.components.map(component => [component.id, component]));

  for (const [index, component] of profile.components.entries()) {
    const path = `profile.components[${index}]`;
    requireText(component.externalSurface, `${path}.externalSurface`);
    requireText(component.semanticOwner, `${path}.semanticOwner`);
    if (!['direct-facade', 'adapter', 'composition', 'format-bridge'].includes(component.boundary)) {
      throw new Error(`${path}.boundary is not supported`);
    }
    if (!Array.isArray(component.conversionCosts)) {
      throw new Error(`${path}.conversionCosts must be an array`);
    }
    requireRecord(component.layer, `${path}.layer`);
    const { owner, dependsOn, sameLayerDependencies } = component.layer;
    if (owner === 'shared') {
      if (
        !Array.isArray(dependsOn) ||
        !Array.isArray(sameLayerDependencies) ||
        dependsOn.length !== 0 ||
        sameLayerDependencies.length !== 0
      ) {
        throw new Error(`${path}.layer shared root cannot declare dependencies`);
      }
    } else {
      const ownerOrder = layers.indexOf(owner);
      if (ownerOrder < 0) throw new Error(`${path}.layer.owner is not supported`);
      if (!Array.isArray(dependsOn) || !Array.isArray(sameLayerDependencies)) {
        throw new Error(`${path}.layer dependencies must be arrays`);
      }
      for (const dependency of dependsOn) {
        if (layers.indexOf(dependency) < 0 || layers.indexOf(dependency) >= ownerOrder) {
          throw new Error(`${path}.layer has an upward or unknown dependency: ${dependency}`);
        }
      }
    }
    if (component.apiMappings !== undefined && !Array.isArray(component.apiMappings)) {
      throw new Error(`${path}.apiMappings must be an array`);
    }
  }

  for (const [index, component] of profile.components.entries()) {
    const path = `profile.components[${index}].layer.sameLayerDependencies`;
    for (const dependencyId of component.layer.sameLayerDependencies) {
      const dependency = componentsById.get(dependencyId);
      if (!dependency) throw new Error(`${path} references unknown component: ${dependencyId}`);
      if (dependency.layer.owner !== component.layer.owner) {
        throw new Error(`${path} references a component from a different layer: ${dependencyId}`);
      }
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visitSameLayer(componentId) {
    if (visiting.has(componentId)) throw new Error(`Same-layer dependency cycle includes ${componentId}`);
    if (visited.has(componentId)) return;
    visiting.add(componentId);
    for (const dependencyId of componentsById.get(componentId).layer.sameLayerDependencies) {
      visitSameLayer(dependencyId);
    }
    visiting.delete(componentId);
    visited.add(componentId);
  }
  for (const component of profile.components) visitSameLayer(component.id);

  for (const [index, claim] of profile.claims.entries()) {
    validateClaim(claim, `profile.claims[${index}]`, componentIds, caseIds, profile);
  }

  for (const [componentIndex, component] of profile.components.entries()) {
    for (const [mappingIndex, mapping] of (component.apiMappings ?? []).entries()) {
      const path = `profile.components[${componentIndex}].apiMappings[${mappingIndex}]`;
      requireText(mapping.upstreamSymbol, `${path}.upstreamSymbol`);
      requireText(mapping.upstreamTypeReference, `${path}.upstreamTypeReference`);
      requireNonEmptyArray(mapping.claimIds, `${path}.claimIds`);
      requireNonEmptyArray(mapping.conformanceCaseIds, `${path}.conformanceCaseIds`);
      if (!['direct-facade', 'adapter', 'wrapper', 'composition', 'format-bridge', 'unsupported'].includes(mapping.mapping)) {
        throw new Error(`${path}.mapping is not supported`);
      }
      if (mapping.mapping === 'unsupported') {
        requireText(mapping.reason, `${path}.reason`);
      } else {
        requireText(mapping.crossjsSymbol, `${path}.crossjsSymbol`);
        requireText(mapping.crossjsTypeReference, `${path}.crossjsTypeReference`);
      }
      for (const claimId of mapping.claimIds) {
        if (!claimIds.has(claimId)) throw new Error(`${path} references unknown claim: ${claimId}`);
      }
      for (const caseId of mapping.conformanceCaseIds) {
        if (!caseIds.has(caseId)) throw new Error(`${path} references unknown conformance case: ${caseId}`);
      }
      const referencedCaseIds = new Set(
        profile.claims
          .filter(claim => mapping.claimIds.includes(claim.id))
          .flatMap(claim => claim.cases.map(testCase => testCase.id))
      );
      for (const caseId of mapping.conformanceCaseIds) {
        if (!referencedCaseIds.has(caseId)) {
          throw new Error(`${path} case ${caseId} is not attached to one of its claims`);
        }
      }
    }
  }

  const implementation = profile.implementation;
  requireRecord(implementation, 'profile.implementation');
  requireText(implementation.rationale, 'profile.implementation.rationale');
  if (!['clean-room', 'licensed-source', 'hybrid'].includes(implementation.mode)) {
    throw new Error('profile.implementation.mode is not supported');
  }
  if (implementation.mode !== 'clean-room') {
    requireNonEmptyArray(implementation.reused, 'profile.implementation.reused');
    for (const [index, source] of implementation.reused.entries()) {
      const path = `profile.implementation.reused[${index}]`;
      requireText(source.upstream, `${path}.upstream`);
      requireText(source.versionOrCommit, `${path}.versionOrCommit`);
      requireTextArray(source.sourceFiles, `${path}.sourceFiles`);
      requireTextArray(source.copiedFiles, `${path}.copiedFiles`);
      requireText(source.licenseId, `${path}.licenseId`);
      validateEvidence(source.licenseEvidence, `${path}.licenseEvidence`);
      if (source.licenseEvidence.kind !== 'license-review') {
        throw new Error(`${path}.licenseEvidence must use license-review evidence`);
      }
      validateEvidence(source.provenanceEvidence, `${path}.provenanceEvidence`);
      if (source.provenanceEvidence.kind !== 'source-review') {
        throw new Error(`${path}.provenanceEvidence must use source-review evidence`);
      }
      requireTextArray(source.noticeFiles, `${path}.noticeFiles`);
      for (const digest of ['source', 'copiedResult']) {
        if (typeof source.integrity?.[digest] !== 'string' || !/^sha256:[a-f\d]{64}$/i.test(source.integrity[digest])) {
          throw new Error(`${path}.integrity.${digest} must be a SHA-256 digest`);
        }
      }
      requireText(source.architecturalFit, `${path}.architecturalFit`);
      if (!layers.includes(source.layer)) throw new Error(`${path}.layer is not supported`);
    }
  }
  if (implementation.mode === 'hybrid') {
    requireTextArray(implementation.cleanRoomComponents, 'profile.implementation.cleanRoomComponents');
  }

  return profile;
}
