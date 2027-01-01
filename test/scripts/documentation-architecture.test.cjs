'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { expandPathPattern } = require('../../scripts/docs/generate-documentation-architecture.cjs');
const { spawnSync } = require('node:child_process');
const { validate } = require('../../scripts/docs/generate-documentation-architecture.cjs');
const root = path.resolve(__dirname, '../..');
test('documentation registry has unique IDs and one owner per output', () => {
  const errors = validate(root, require('../../conformance/documentation-registry.json'));
  assert.deepEqual(errors, []);
});
test('rejects duplicate output ownership and unknown statuses', () => {
  const data = structuredClone(require('../../conformance/documentation-registry.json'));
  data.entries[1].output_paths.push(data.entries[0].output_paths[0]);
  data.entries[1].status = 'unknown';
  const errors = validate(root, data);
  assert.ok(errors.some(x => x.includes('multiple owners')));
  assert.ok(errors.some(x => x.includes('Unknown documentation status')));
});
test('generated documentation is current', () => {
  const result = spawnSync(process.execPath, ['scripts/docs/generate-documentation-architecture.cjs', '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('expands recursive globs and rejects empty or escaping patterns', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-doc-registry-'));
  try {
    fs.mkdirSync(path.join(temp, 'docs', 'nested'), { recursive: true });
    fs.writeFileSync(path.join(temp, 'docs', 'a.md'), 'a');
    fs.writeFileSync(path.join(temp, 'docs', 'nested', 'b.md'), 'b');
    const files = ['docs/a.md', 'docs/nested/b.md'];
    assert.deepEqual(expandPathPattern(temp, 'docs/**/*.md', files), files);
    assert.throws(() => expandPathPattern(temp, 'missing/**/*.md', files), /matches no/);
    assert.throws(() => expandPathPattern(temp, '../outside.md', files), /escapes repository root/);
    assert.throws(() => expandPathPattern(temp, '/absolute.md', files), /escapes repository root/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
test('rejects unknown authority, missing generator and source/output conflicts', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-doc-registry-'));
  try {
    fs.writeFileSync(path.join(temp, 'source.json'), '{}');
    fs.writeFileSync(path.join(temp, 'output.md'), 'draft');
    const data = {
      schema_version: 1,
      policy: { principles: ['p'], change_protocol: ['c'], archive_policy: { principle: 'p', required_before_repository_reset: 'r' } },
      known_gaps: [],
      entries: [{
        id: 'DOC-X', title: 'X', authority: 'made_up', status: 'generated_and_validated',
        update_trigger: 'change', source_paths: ['source.json'], output_paths: ['source.json'],
        generator_paths: ['missing/generator.cjs'], validation: ['node test.cjs']
      }]
    };
    const errors = validate(temp, data);
    assert.ok(errors.some(x => x.includes('Unknown documentation authority')));
    assert.ok(errors.some(x => x.includes('invalid generator')));
    assert.ok(errors.some(x => x.includes('Source/output overlap')));
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
test('rejects duplicate output ownership after glob expansion', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-doc-registry-'));
  try {
    fs.writeFileSync(path.join(temp, 'source.json'), '{}');
    fs.writeFileSync(path.join(temp, 'output.md'), 'draft');
    const entry = id => ({ id, title: id, authority: 'machine_registry', status: 'generated_and_validated',
      update_trigger: 'change', source_paths: ['source.json'], output_paths: ['output.md'], validation: ['node test.cjs'] });
    const data = { schema_version: 1, policy: { principles: ['p'], change_protocol: ['c'], archive_policy: {} },
      known_gaps: [], entries: [entry('DOC-A'), entry('DOC-B')] };
    assert.ok(validate(temp, data).some(x => x.includes('multiple owners')));
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('rejects authority and status combinations that contradict ownership', () => {
  const data = structuredClone(require('../../conformance/documentation-registry.json'));
  data.entries[0].status = 'human_authored_release_record';
  const errors = validate(root, data);
  assert.ok(errors.some(x => x.includes('authority/status mismatch')));
});
