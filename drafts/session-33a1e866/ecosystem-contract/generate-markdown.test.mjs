import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  generateMarkdownFile,
  renderMarkdown,
  validateProposal
} from './generate-markdown.mjs';

const directory = dirname(fileURLToPath(import.meta.url));
const proposal = JSON.parse(
  readFileSync(join(directory, 'proposal.json'), 'utf8')
);
const contractSource = readFileSync(join(directory, 'contract.ts'), 'utf8');
const validatorSource = readFileSync(join(directory, proposal.runtimeValidator), 'utf8');

test('proposal validates the normative ordered layer model and pilot', () => {
  assert.doesNotThrow(() => validateProposal(proposal));
});

test('proposal rejects an incorrect layer order', () => {
  const invalid = structuredClone(proposal);
  invalid.architecture.layers[1].id = 'foundation';
  assert.throws(() => validateProposal(invalid), /ordered core layers/);
});

test('proposal requires ecosystem targets to belong to valid layers and document reuse safeguards', () => {
  const invalidLayer = structuredClone(proposal);
  invalidLayer.ecosystemScope.targets[0].layer = 'domain';
  assert.throws(() => validateProposal(invalidLayer), /belong to the ecosystems layer/);

  const missingReuseSafeguards = structuredClone(proposal);
  delete missingReuseSafeguards.ecosystemScope.targets[0].reuseAssessment.requiredBeforeReuse;
  assert.throws(() => validateProposal(missingReuseSafeguards), /source reuse safeguards/);

  const invalidPriority = structuredClone(proposal);
  invalidPriority.ecosystemScope.targets[0].priority.signals[0].score = 1.1;
  assert.throws(() => validateProposal(invalidPriority), /between 0 and 1/);

  const missingSlice = structuredClone(proposal);
  delete missingSlice.ecosystemScope.targets[0].nextExecutableSlice;
  assert.throws(() => validateProposal(missingSlice), /next executable slice/);
});

test('proposal rejects missing required task specification fields', () => {
  const invalid = structuredClone(proposal);
  delete invalid.taskSpecification.testPlan;
  assert.throws(() => validateProposal(invalid), /Missing task specification field: testPlan/);

  const emptyList = structuredClone(proposal);
  emptyList.taskSpecification.affectedPlatforms = [];
  assert.throws(() => validateProposal(emptyList), /non-empty string list: affectedPlatforms/);
});

test('proposal requires extension claims and evidence source classification', () => {
  const missingExtension = structuredClone(proposal);
  delete missingExtension.claimVocabulary.CROSSJS_EXTENSION;
  assert.throws(() => validateProposal(missingExtension), /claim status: CROSSJS_EXTENSION/);

  const missingSourceClasses = structuredClone(proposal);
  missingSourceClasses.evidenceProtocol.sourceClasses = [];
  assert.throws(() => validateProposal(missingSourceClasses), /claim source classes/);

  const missingDecisionEvidence = structuredClone(proposal);
  missingDecisionEvidence.evidenceProtocol.sources =
    missingDecisionEvidence.evidenceProtocol.sources.filter(source => source !== 'design-decision');
  assert.throws(() => validateProposal(missingDecisionEvidence), /design-decision evidence kind/);
});

test('proposal requires the layerless shared root exactly once and last', () => {
  const missingShared = structuredClone(proposal);
  missingShared.architecture.layers.pop();
  assert.throws(() => validateProposal(missingShared), /ordered core layers/);

  const duplicateShared = structuredClone(proposal);
  duplicateShared.architecture.layers.push(
    structuredClone(duplicateShared.architecture.layers.at(-1))
  );
  assert.throws(() => validateProposal(duplicateShared), /ordered core layers/);
});

test('proposal rejects pilot targets assigned to unknown layers', () => {
  const invalid = structuredClone(proposal);
  invalid.pilot.targets[0].layer = 'platform';
  assert.throws(() => validateProposal(invalid), /Unknown pilot target layer/);
});

test('proposal rejects source reuse without required evidence safeguards', () => {
  const invalid = structuredClone(proposal);
  invalid.implementationPolicy.reuseRequirements =
    invalid.implementationPolicy.reuseRequirements.filter(
      requirement => !requirement.startsWith('Record license identifier')
    );
  assert.throws(() => validateProposal(invalid), /source-reuse safeguard/);
});

test('generated Markdown contains the source contract and draft boundaries', () => {
  const markdown = renderMarkdown(proposal, contractSource, validatorSource);
  assert.match(markdown, /Generated from `proposal\.json` and `contract\.ts`/);
  assert.match(markdown, /export interface EcosystemProfile/);
  assert.match(markdown, /export type ApiMapping/);
  assert.match(markdown, /export function validateProfile/);
  assert.match(markdown, /MUST_MATCH/);
  assert.match(markdown, /CROSSJS_EXTENSION/);
  assert.match(markdown, /Claim source classes/);
  assert.match(markdown, /### Test plan/);
  assert.match(markdown, /Source reuse and implementation selection/);
  assert.match(markdown, /node-rapids \/ RAPIDS.ai for Node.js/);
  assert.match(markdown, /bbf91961c9f074dceb8974d3f890443ed2c05f81/);
  assert.match(markdown, /not a pure-JavaScript implementation/);
  assert.match(markdown, /26\.4\.0/);
  assert.match(markdown, /Binding inventory observations/);
  assert.match(markdown, /does not establish broad cuGraph API coverage/);
  assert.match(markdown, /0\.90/);
  assert.match(markdown, /not comparable to the strategy's full ecosystem ranking/);
  assert.match(markdown, /Next executable slice/);
  assert.match(markdown, /Pinned cuDF public API and Arrow interchange research slice/);
  assert.match(markdown, /Keep CUDA\/RAPIDS native providers optional/);
  assert.match(markdown, /@rapidsai\/cuspatial/);
  assert.match(markdown, /not an accepted architecture decision/);
});

test('checked-in Markdown matches the machine-readable sources', () => {
  const expected = renderMarkdown(proposal, contractSource, validatorSource);
  assert.equal(generateMarkdownFile({ check: true }), expected);
});
