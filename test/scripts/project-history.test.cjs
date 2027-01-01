'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { validateSnapshot } = require('../../scripts/docs/project-history/generate.cjs');

function fixture() {
  return {
    history: {
      capture: { commit_history: { total_records: 1, pages: 1, total_unique_known_at_delta_capture: 1 }, pull_request_history: { total_records: 1 }, existing_decision_log: { records: 1 }, audit_catalog: { audits: 1 }, development_branch_delta: { total_records: 0 }, discussion_comments: { issue_comments: 0, inline_review_comments: 0, submitted_reviews: 0, review_threads: 0, review_endpoints_checked_for_prs: 1, review_endpoint_prs_not_yet_checked: 0, complete_review_history: true } },
      historical_phases: [{ id: 'P1', title: 'Phase', evidence: ['PR #1'] }]
    },
    decisions: {
      status_vocabulary: ['adopted', 'proposed'],
      attribution_vocabulary: ['maintainer-explicit', 'repository-evidence'],
      records: [{ id: 'D1', title: 'Decision', status: 'adopted', attribution: 'maintainer-explicit', decision: 'Do X', motivation: 'Because Y', evidence: [{ ref: 'PR #1' }] }]
    },
    research: { principles: [{ id: 'R1', decision_ref: 'D1' }] },
    commitArchives: [{ records: [{ sha: 'abc', message: 'feat: add X', author: { date: '2027-01-01' } }] }],
    developmentArchive: { records: [] },
    repositoryRefsArchive: { branches: { complete: true, count: 1, records: [{ name: 'main', head_sha: 'abc' }] }, tags: { complete: true, count: 0, records: [] }, releases: { complete: true, count: 0, records: [] } },
    discussionCommentsArchive: { issue_comments: [], inline_review_comments: [], submitted_reviews: [], review_threads: [], pr_review_inventory: [{ pr_number: 1, submitted_reviews: 0, review_threads: 0, review_endpoint_checked: true }] },
    pullRequestArchive: { records: [{ number: 1 }] },
    decisionLogSnapshot: { snapshot: { records: [{ id: 'LEGACY1' }] } },
    auditCatalogSnapshot: { snapshot: { audits: [{ id: 'AUDIT1' }] } }
  };
}

test('validates a complete minimal history snapshot', () => {
  const result = validateSnapshot(fixture());
  assert.deepEqual(result.errors, []);
  assert.equal(result.commitCount, 1);
  assert.equal(result.uniqueCommitCount, 1);
  assert.equal(result.pullRequestCount, 1);
});

test('detects missing or duplicate commit records and archive count drift', () => {
  const data = fixture();
  data.commitArchives[0].records.push({ sha: 'abc', message: 'duplicate' });
  const result = validateSnapshot(data);
  assert.ok(result.errors.some((e) => e.includes('Duplicate commit SHA')));
  assert.ok(result.errors.some((e) => e.includes('Commit archive count mismatch')));
});

test('rejects incomplete or inconsistent current repository ref inventories', () => {
  const data = fixture();
  data.repositoryRefsArchive.tags.complete = false;
  data.repositoryRefsArchive.branches.records.push({ name: 'main', head_sha: 'duplicate' });
  data.repositoryRefsArchive.branches.count = 2;
  const result = validateSnapshot(data);
  assert.ok(result.errors.some((e) => e.includes('Repository refs inventory is incomplete: tags')));
  assert.ok(result.errors.some((e) => e.includes('Duplicate repository branch name')));
});

test('rejects decision commit evidence that is not present in the captured commit archives', () => {
  const data = fixture();
  data.decisions.records[0].evidence.push({ kind: 'commit', ref: 'f'.repeat(40), detail: 'not captured' });
  const result = validateSnapshot(data);
  assert.ok(result.errors.some((e) => e.includes('Commit evidence is not present in the captured archives')));
});

test('requires a review-endpoint result for every archived pull request', () => {
  const data = fixture();
  data.discussionCommentsArchive.pr_review_inventory = [];
  const result = validateSnapshot(data);
  assert.ok(result.errors.some((e) => e.includes('PR review endpoint inventory does not cover every archived PR')));
});

test('rejects duplicate or mismatched repository discussion comment archives', () => {
  const data = fixture();
  data.discussionCommentsArchive.issue_comments.push({ id: 1 }, { id: 1 });
  data.history.capture.discussion_comments.issue_comments = 2;
  const result = validateSnapshot(data);
  assert.ok(result.errors.some((e) => e.includes('Duplicate repository issue-comment ID')));
});

test('validates development archive pagination evidence and first-parent continuity', () => {
  const data = fixture();
  data.history.capture.development_branch_delta.total_records = 2;
  data.history.capture.commit_history.total_unique_known_at_delta_capture = 3;
  data.developmentArchive = {
    source: {
      captured_ref_sha: 'def',
      base_commit: 'abc',
      pages: { first: 1, last: 1, per_page: 100 },
      completeness: {
        complete_through_captured_tip: true,
        records: 2,
        unique_shas: 2,
        parent_chain_contiguous: true
      }
    },
    records: [
      { sha: 'def', parents: ['ghi'], message: 'newest', author: { date: '2027-01-03' } },
      { sha: 'ghi', parents: ['abc'], message: 'oldest', author: { date: '2027-01-02' } }
    ]
  };
  assert.deepEqual(validateSnapshot(data).errors, []);
  data.developmentArchive.records[0].parents = ['broken'];
  assert.ok(validateSnapshot(data).errors.some((e) => e.includes('parent-chain break')));
});

test('detects duplicate decisions and broken successor/principle references', () => {
  const data = fixture();
  data.decisions.records.push({ ...data.decisions.records[0], superseded_by: 'MISSING' });
  data.research.principles.push({ id: 'R2', decision_ref: 'MISSING' });
  const result = validateSnapshot(data);
  assert.ok(result.errors.some((e) => e.includes('duplicate decision ID')));
  assert.ok(result.errors.some((e) => e.includes('Unknown successor')));
  assert.ok(result.errors.some((e) => e.includes('Unknown decision reference')));
});

test('generated research documents match the machine-readable sources', () => {
  const root = path.resolve(__dirname, '../..');
  const script = path.join(root, 'scripts/docs/project-history/generate.cjs');
  const result = spawnSync(process.execPath, [script, '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
