import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(directory, 'proposal.json');
const contractPath = join(directory, 'contract.ts');
const outputPath = join(directory, 'PROPOSAL.md');

export function validateProposal(proposal) {
  const required = [
    'id',
    'title',
    'purpose',
    'runtimeValidator',
    'taskSpecification',
    'architecture',
    'ecosystemScope',
    'claimVocabulary',
    'evidenceProtocol',
    'implementationPolicy',
    'pilot',
    'agentExecutionProtocol'
  ];

  for (const key of required) {
    if (!(key in proposal)) throw new Error(`Missing proposal field: ${key}`);
  }

  if (proposal.schemaVersion !== 1) {
    throw new Error('Unsupported proposal schemaVersion');
  }

  const taskSpecification = proposal.taskSpecification;
  const requiredTaskFields = [
    'problem',
    'intendedOutcome',
    'scope',
    'nonGoals',
    'acceptanceCriteria',
    'affectedPlatforms',
    'compatibilityConstraints',
    'testPlan',
    'riskLevel'
  ];
  for (const field of requiredTaskFields) {
    if (!(field in taskSpecification)) {
      throw new Error(`Missing task specification field: ${field}`);
    }
  }
  for (const field of [
    'scope',
    'nonGoals',
    'acceptanceCriteria',
    'affectedPlatforms',
    'compatibilityConstraints',
    'testPlan'
  ]) {
    if (
      !Array.isArray(taskSpecification[field]) ||
      taskSpecification[field].length === 0 ||
      taskSpecification[field].some(item => typeof item !== 'string' || !item.trim())
    ) {
      throw new Error(`Task specification field must be a non-empty string list: ${field}`);
    }
  }

  const requiredClaimStatuses = [
    'MUST_MATCH',
    'DOCUMENTED_DIFFERENCE',
    'CROSSJS_EXTENSION',
    'UNSUPPORTED',
    'UNVERIFIED'
  ];
  for (const status of requiredClaimStatuses) {
    if (typeof proposal.claimVocabulary[status] !== 'string') {
      throw new Error(`Missing compatibility claim status: ${status}`);
    }
  }
  if (
    !Array.isArray(proposal.evidenceProtocol.sourceClasses) ||
    proposal.evidenceProtocol.sourceClasses.length === 0
  ) {
    throw new Error('Evidence protocol requires claim source classes');
  }
  if (!proposal.evidenceProtocol.sources.includes('design-decision')) {
    throw new Error('Evidence protocol requires the design-decision evidence kind');
  }

  const expectedLayers = [
    'env',
    'compat',
    'foundation',
    'domain',
    'interoperability',
    'ecosystems'
  ];
  const expectedLayerIds = [...expectedLayers, 'shared'];
  const layerIds = proposal.architecture.layers.map(layer => layer.id);
  if (JSON.stringify(layerIds) !== JSON.stringify(expectedLayerIds)) {
    throw new Error('Architecture layers do not match the ordered core layers');
  }

  for (const [index, layer] of proposal.architecture.layers.entries()) {
    if (layer.id === 'shared') {
      if (layer.order !== null || !layer.dependencyRule) {
        throw new Error('The shared root must remain layerless');
      }
    } else if (layer.order !== index) {
      throw new Error(`Incorrect order for architecture layer: ${layer.id}`);
    }
  }

  if (!Array.isArray(proposal.ecosystemScope.targets) || proposal.ecosystemScope.targets.length === 0) {
    throw new Error('Ecosystem scope requires at least one target');
  }
  for (const target of proposal.ecosystemScope.targets) {
    if (!target.id || !target.name || target.layer !== 'ecosystems') {
      throw new Error(`Ecosystem target must have identity and belong to the ecosystems layer: ${target.id ?? '(missing id)'}`);
    }
    if (!Array.isArray(target.publicSurfaces) || target.publicSurfaces.length === 0) {
      throw new Error(`Ecosystem target requires public surfaces: ${target.id}`);
    }
    if (!Array.isArray(target.bindingInventoryFindings) || target.bindingInventoryFindings.length === 0) {
      throw new Error(`Ecosystem target requires concrete binding inventory findings: ${target.id}`);
    }
    if (!Array.isArray(target.priority?.signals) || target.priority.signals.length === 0) {
      throw new Error(`Ecosystem target requires provisional priority signals: ${target.id}`);
    }
    for (const signal of target.priority.signals) {
      if (!Number.isFinite(signal.score) || signal.score < 0 || signal.score > 1) {
        throw new Error(`Ecosystem priority score must be between 0 and 1: ${signal.id}`);
      }
    }
    if (!target.nextExecutableSlice) {
      throw new Error(`Ecosystem target requires a next executable slice: ${target.id}`);
    }
    const slice = target.nextExecutableSlice;
    for (const field of ['id', 'title', 'objective']) {
      if (typeof slice[field] !== 'string' || !slice[field].trim()) {
        throw new Error(`RAPIDS executable slice requires ${field}: ${target.id}`);
      }
    }
    for (const field of ['scope', 'nonGoals', 'acceptanceCriteria', 'dependencyOrder', 'expectedArtifacts']) {
      if (!Array.isArray(slice[field]) || slice[field].length === 0) {
        throw new Error(`RAPIDS executable slice requires ${field}: ${target.id}`);
      }
    }
    if (!target.reuseAssessment || !Array.isArray(target.reuseAssessment.requiredBeforeReuse)) {
      throw new Error(`Ecosystem target requires source reuse safeguards: ${target.id}`);
    }
    if (!/^[a-f\d]{40}$/i.test(target.upstream.sourceCommit ?? '')) {
      throw new Error(`Ecosystem target must pin a 40-character source commit: ${target.id}`);
    }
  }

  if (!proposal.pilot.targets.length || !proposal.pilot.blackBoxCases.length) {
    throw new Error('Pilot requires target profiles and black-box cases');
  }

  for (const target of proposal.pilot.targets) {
    if (!expectedLayers.includes(target.layer)) {
      throw new Error(`Unknown pilot target layer: ${target.layer}`);
    }
  }

  const requiredReuseEvidence = [
    'Record license identifier and license-review evidence that permits intended use and redistribution.',
    'Record provenance and preserve required notices.',
    'Record integrity digest for reused source and copied result.',
    'Explain why the code fits the owning layer, public contract, supported platforms, interoperability requirements, and performance goals.'
  ];
  for (const requirement of requiredReuseEvidence) {
    if (!proposal.implementationPolicy.reuseRequirements.includes(requirement)) {
      throw new Error(`Missing source-reuse safeguard: ${requirement}`);
    }
  }
}

export function renderMarkdown(proposal, contractSource, validatorSource) {
  validateProposal(proposal);
  const lines = [
    `# ${proposal.title}`,
    '',
    `> Generated from \`proposal.json\` and \`contract.ts\`. Status: **${proposal.status}**. This is a draft, not an accepted architecture decision or compatibility claim.`,
    '',
    '## Purpose',
    '',
    proposal.purpose,
    '',
    '## Task specification',
    '',
    `**Problem:** ${proposal.taskSpecification.problem}`,
    '',
    `**Intended outcome:** ${proposal.taskSpecification.intendedOutcome}`,
    '',
    '### Affected platforms',
    '',
    ...proposal.taskSpecification.affectedPlatforms.map(item => `- ${item}`),
    '',
    '### Compatibility constraints',
    '',
    ...proposal.taskSpecification.compatibilityConstraints.map(item => `- ${item}`),
    '',
    '### Scope',
    '',
    ...proposal.taskSpecification.scope.map(item => `- ${item}`),
    '',
    '### Non-goals',
    '',
    ...proposal.taskSpecification.nonGoals.map(item => `- ${item}`),
    '',
    '### Acceptance criteria',
    '',
    ...proposal.taskSpecification.acceptanceCriteria.map(item => `- [ ] ${item}`),
    '',
    '### Test plan',
    '',
    ...proposal.taskSpecification.testPlan.map(item => `- ${item}`),
    '',
    `**Risk:** ${proposal.taskSpecification.riskLevel}.`,
    '',
    `**Public API impact:** ${proposal.taskSpecification.publicApiImpact}`,
    '',
    `**Migration/release impact:** ${proposal.taskSpecification.migrationAndReleaseImpact}`,
    '',
    '## Layer ownership',
    '',
    '| Layer | Order | Owns | Examples |',
    '|---|---:|---|---|',
    ...proposal.architecture.layers.map(layer =>
      `| \`${layer.id}\` | ${layer.order ?? '—'} | ${layer.owns.join('; ')} | ${layer.examples?.join('; ') ?? layer.dependencyRule} |`
    ),
    '',
    '### Dependency rules',
    '',
    ...proposal.architecture.dependencyRules.map(rule => `- ${rule}`),
    '',
    '### Ownership examples',
    '',
    ...proposal.architecture.ownershipExamples.map(
      example =>
        `- **${example.concern}:** owner — ${example.owner}; support — ${example.support}.`
    ),
    '',
    '## Ecosystem targets in scope',
    '',
    ...proposal.ecosystemScope.targets.flatMap(target => [
      `### ${target.name}`,
      '',
      `- **Layer/status:** \`${target.layer}\` / \`${target.status}\``,
      `- **Priority assessment:** ${target.priorityAssessment}`,
      `- **Repository:** ${target.upstream.repository}`,
      `- **API reference:** ${target.upstream.apiReference}`,
      `- **Research snapshot:** ${target.upstream.retrievedAt}`,
      `- **Source commit:** [\`${target.upstream.sourceCommit}\`](${target.upstream.repository}/commit/${target.upstream.sourceCommit}) (${target.upstream.sourceCommitDate})`,
      '',
      'Research references:',
      '',
      ...Object.entries(target.upstream)
        .filter(([key, value]) =>
          ['repository', 'apiReference', 'readme', 'bindingsInventory', 'usageGuide', 'license'].includes(key) &&
          typeof value === 'string'
        )
        .map(([key, value]) => `- [${key}](${value})`),
      ...target.upstream.packageManifests.map(url => `- [package manifest](${url})`),
      '',
      target.observedFacts.map(fact => `- ${fact}`).join('\n'),
      '',
      `**Provisional priority scores (${target.priority.scale}; confidence: ${target.priority.confidence}):** ${target.priority.comparability}`,
      '',
      '| Milestone signal | Score | Rationale |',
      '|---|---:|---|',
      ...target.priority.signals.map(signal =>
        `| \`${signal.id}\` | ${signal.score.toFixed(2)} | ${signal.rationale} |`
      ),
      '',
      `**Overlap conclusion:** ${target.overlapConclusion}`,
      '',
      'Binding inventory observations:',
      '',
      ...target.bindingInventoryFindings.map(
        finding => `- **${finding.area}:** ${finding.finding} ${finding.interpretation}`
      ),
      '',
      '| Public surface | Package | Scope | CrossJS layer | Lower-layer ownership |',
      '|---|---|---|---|---|',
      ...target.publicSurfaces.map(surface =>
        `| \`${surface.id}\` | \`${surface.package}\` | ${surface.scope} | \`${surface.crossjsLayer}\` | ${surface.lowerLayerOwnership.map(layer => `\`${layer}\``).join(', ')} |`
      ),
      '',
      'Related bindings:',
      '',
      ...target.relatedBindings.map(binding =>
        `- \`${binding.package}\`: public facade in \`${binding.surfaceLayer}\`; provider ownership in \`${binding.crossjsProviderOwnership}\` — ${binding.role}.`
      ),
      '',
      'CrossJS overlap:',
      '',
      ...target.crossjsOverlap.map(item => `- ${item}`),
      '',
      `Repository license identified in the checked metadata: \`${target.reuseAssessment.repositoryLicense}\`. This is not a blanket file-level reuse clearance.`,
      '',
      'Reuse potential and cautions:',
      '',
      `- ${target.reuseAssessment.reusePotential}`,
      ...target.reuseAssessment.notSafeToAssume.map(item => `- ${item}`),
      '',
      'Required before copying source:',
      '',
      ...target.reuseAssessment.requiredBeforeReuse.map(item => `- ${item}`),
      '',
      `**Pilot disposition:** ${target.pilotDisposition}`,
      '',
      '### Next executable slice',
      '',
      `**${target.nextExecutableSlice.title}** (${target.nextExecutableSlice.status})`,
      '',
      target.nextExecutableSlice.objective,
      '',
      'Scope:',
      '',
      ...target.nextExecutableSlice.scope.map(item => `- ${item}`),
      '',
      'Non-goals:',
      '',
      ...target.nextExecutableSlice.nonGoals.map(item => `- ${item}`),
      '',
      'Dependency order:',
      '',
      ...target.nextExecutableSlice.dependencyOrder.map((item, index) => `${index + 1}. ${item}`),
      '',
      'Acceptance criteria:',
      '',
      ...target.nextExecutableSlice.acceptanceCriteria.map(item => `- [ ] ${item}`),
      '',
      'Expected artifacts:',
      '',
      ...target.nextExecutableSlice.expectedArtifacts.map(item => `- ${item}`),
      ''
    ]),
    '## Claim and verification vocabulary',
    '',
    ...Object.entries(proposal.claimVocabulary).map(
      ([key, value]) => `- \`${key}\`: ${value}`
    ),
    '',
    'Claim source classes: ' + proposal.evidenceProtocol.sourceClasses.map(source => `\`${source}\``).join(', ') + '.',
    '',
    'Verification states: ' + proposal.verificationStates.map(state => `\`${state}\``).join(', ') + '.',
    '',
    '## Evidence and black-box observation protocol',
    '',
    'Record these fields for each observation:',
    '',
    ...proposal.evidenceProtocol.requiredForObservation.map(item => `- ${item}`),
    '',
    'Evidence kinds: ' + proposal.evidenceProtocol.sources.map(kind => `\`${kind}\``).join(', ') + '.',
    '',
    ...proposal.evidenceProtocol.handling.map(rule => `- ${rule}`),
    '',
    '## Source reuse and implementation selection',
    '',
    ...Object.entries(proposal.implementationPolicy.modes).map(
      ([mode, description]) => `- **${mode}:** ${description}`
    ),
    '',
    'Reuse requirements:',
    '',
    ...proposal.implementationPolicy.reuseRequirements.map(rule => `- ${rule}`),
    '',
    `Implementation mode is selected at this granularity: ${proposal.implementationPolicy.decisionGranularity}`,
    '',
    'Selection factors:',
    '',
    ...proposal.implementationPolicy.selectionFactors.map(factor => `- ${factor}`),
    '',
    '## Pilot: vector-to-inference',
    '',
    ...proposal.pilot.workflow.map((step, index) => `${index + 1}. ${step}`),
    '',
    '| Target | Layer | Contract slice |',
    '|---|---|---|',
    ...proposal.pilot.targets.map(
      target => `| \`${target.id}\` | \`${target.layer}\` | ${target.surface} |`
    ),
    '',
    'Initial black-box cases:',
    '',
    ...proposal.pilot.blackBoxCases.map(item => `- ${item}`),
    '',
    'Comparison policy:',
    '',
    ...proposal.pilot.comparisonRules.map(rule => `- ${rule}`),
    '',
    'Deferred pilot scope:',
    '',
    ...proposal.pilot.initiallyDeferred.map(item => `- ${item}`),
    '',
    '## Agent implementation protocol',
    '',
    ...proposal.agentExecutionProtocol.map((step, index) => `${index + 1}. ${step}`),
    '',
    '## Draft TypeScript contract',
    '',
    'The type file is the machine-readable contract shape; this generated section is a review aid. Compile-time structure does not prove runtime behavior, legal permission, or ecosystem compatibility.',
    '',
    '```ts',
    contractSource.trimEnd(),
    '```',
    '',
    '## Draft runtime profile validator',
    '',
    `The dependency-free validator in \`${proposal.runtimeValidator}\` checks runtime profile records against the draft invariants. Its tests are executable examples, not a substitute for target-specific conformance evidence.`,
    '',
    '```js',
    validatorSource.trimEnd(),
    '```',
    '',
    '## Reconciliation after architecture migration',
    '',
    proposal.deferredIntegration.reason,
    '',
    ...proposal.deferredIntegration.whenResumed.map(item => `- ${item}`),
    '',
    '## Assumptions',
    '',
    ...proposal.taskSpecification.assumptions.map(item => `- ${item}`),
    '',
    `**Proposal ID:** \`${proposal.id}\``,
    ''
  ];
  return lines.join('\n');
}

export function generateMarkdownFile({ check = false } = {}) {
  const proposal = JSON.parse(readFileSync(sourcePath, 'utf8'));
  const contractSource = readFileSync(contractPath, 'utf8');
  const validatorPath = join(directory, proposal.runtimeValidator);
  const validatorSource = readFileSync(validatorPath, 'utf8');
  const markdown = renderMarkdown(proposal, contractSource, validatorSource);

  if (check) {
    let existing = '';
    try {
      existing = readFileSync(outputPath, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (existing !== markdown) {
      console.error('Generated ecosystem contract proposal is stale.');
      console.error('Run node drafts/session-33a1e866/ecosystem-contract/generate-markdown.mjs');
      process.exitCode = 1;
    } else {
      console.log('Generated ecosystem contract proposal is current.');
    }
  } else {
    writeFileSync(outputPath, markdown);
    console.log(`Generated ${outputPath}`);
  }
  return markdown;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateMarkdownFile({ check: process.argv.includes('--check') });
}
