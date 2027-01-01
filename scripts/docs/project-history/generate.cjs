#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../../..');
const ARCHIVE_FILES = [
  'conformance/history/commit-history-main-001.json',
  'conformance/history/commit-history-main-002.json',
  'conformance/history/commit-history-main-003.json'
];
function readJson(root, p) { return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8')); }
function validateSnapshot(data) {
  const errors = [];
  const commits = data.commitArchives.flatMap((a) => a.records || []);
  const seen = new Set();
  for (const c of commits) {
    if (!c.sha || typeof c.message !== 'string') errors.push('Commit missing SHA or full message.');
    if (seen.has(c.sha)) errors.push('Duplicate commit SHA: ' + c.sha);
    seen.add(c.sha);
  }
  if (commits.length !== data.history.capture.commit_history.total_records) errors.push('Commit archive count mismatch.');
  const devCommits = data.developmentArchive.records || [];
  if (devCommits.length !== data.history.capture.development_branch_delta.total_records) errors.push('Development branch delta count mismatch.');
  if (devCommits.length) {
    const source = data.developmentArchive.source || {};
    const completeness = source.completeness || {};
    if (source.captured_ref_sha !== devCommits[0].sha) errors.push('Development archive captured tip does not match its first record.');
    if (completeness.complete_through_captured_tip !== true) errors.push('Development archive is not marked complete through its captured tip.');
    if (completeness.records !== devCommits.length) errors.push('Development archive completeness record count mismatch.');
    if (completeness.unique_shas !== new Set(devCommits.map((x) => x.sha)).size) errors.push('Development archive unique SHA count mismatch.');
    if (completeness.parent_chain_contiguous !== true) errors.push('Development archive parent chain is not verified.');
    if (!source.pages || !Number.isInteger(source.pages.first) || !Number.isInteger(source.pages.last) || !Number.isInteger(source.pages.per_page)) errors.push('Development archive pagination evidence is incomplete.');
    for (let i = 0; i < devCommits.length - 1; i++) {
      if (!(devCommits[i].parents || []).includes(devCommits[i + 1].sha)) errors.push('Development archive parent-chain break at ' + devCommits[i].sha);
    }
    if (!source.base_commit || !(devCommits[devCommits.length - 1].parents || []).includes(source.base_commit)) errors.push('Development archive does not terminate at its declared baseline.');
  }
  const mainShas = new Set(commits.map((x) => x.sha));
  for (const x of devCommits) {
    if (mainShas.has(x.sha)) errors.push('Development delta duplicates main commit: ' + x.sha);
    if (seen.has(x.sha)) errors.push('Duplicate development commit SHA: ' + x.sha);
    seen.add(x.sha);
  }
  if (seen.size !== data.history.capture.commit_history.total_unique_known_at_delta_capture) errors.push('Total known unique commit count mismatch.');
  if (data.pullRequestArchive.records.length !== data.history.capture.pull_request_history.total_records) errors.push('PR archive count mismatch.');
  const refs = data.repositoryRefsArchive;
  if (!refs) errors.push('Repository refs archive is missing.');
  else {
    for (const key of ['branches', 'tags', 'releases']) {
      const group = refs[key];
      if (!group || group.complete !== true || !Array.isArray(group.records)) errors.push('Repository refs inventory is incomplete: ' + key);
      else if (group.count !== group.records.length) errors.push('Repository refs count mismatch: ' + key);
    }
    const branchNames = (refs.branches && refs.branches.records || []).map((x) => x.name);
    if (new Set(branchNames).size !== branchNames.length) errors.push('Duplicate repository branch name.');
    for (const branch of (refs.branches && refs.branches.records || [])) if (!branch.name || !branch.head_sha) errors.push('Repository branch is missing its name or head SHA.');
  }
  if (data.decisionLogSnapshot.snapshot.records.length !== data.history.capture.existing_decision_log.records) errors.push('Existing decision-log snapshot count mismatch.');
  if (data.auditCatalogSnapshot.snapshot.audits.length !== data.history.capture.audit_catalog.audits) errors.push('Audit-catalog snapshot count mismatch.');
  const discussionArchive = data.discussionCommentsArchive;
  const discussionCapture = data.history.capture.discussion_comments || {};
  if (!discussionArchive) errors.push('Repository discussion-comment archive is missing.');
  else {
    for (const [key, countKey] of [['issue_comments', 'issue_comments'], ['inline_review_comments', 'inline_review_comments'], ['submitted_reviews', 'submitted_reviews'], ['review_threads', 'review_threads']]) {
      if (!Array.isArray(discussionArchive[key])) errors.push('Repository discussion archive collection is missing: ' + key);
      else if (discussionArchive[key].length !== discussionCapture[countKey]) errors.push('Repository discussion archive count mismatch: ' + key);
    }
    const issueIds = (discussionArchive.issue_comments || []).map((x) => x.id);
    if (new Set(issueIds).size !== issueIds.length) errors.push('Duplicate repository issue-comment ID.');
    const inlineIds = (discussionArchive.inline_review_comments || []).map((x) => x.id);
    if (new Set(inlineIds).size !== inlineIds.length) errors.push('Duplicate inline review-comment ID.');
    const reviewInventory = discussionArchive.pr_review_inventory || [];
    const expectedPrs = new Set(data.pullRequestArchive.records.map((x) => x.number));
    const reviewedPrs = new Set(reviewInventory.map((x) => x.pr_number));
    if (reviewInventory.length !== expectedPrs.size || reviewedPrs.size !== expectedPrs.size) errors.push('PR review endpoint inventory does not cover every archived PR exactly once.');
    for (const item of reviewInventory) if (!expectedPrs.has(item.pr_number) || item.review_endpoint_checked !== true) errors.push('Invalid PR review endpoint inventory entry: ' + item.pr_number);
    if (reviewInventory.reduce((n, x) => n + (x.submitted_reviews || 0), 0) !== discussionArchive.submitted_reviews.length) errors.push('Submitted review inventory count mismatch.');
    if (reviewInventory.reduce((n, x) => n + (x.review_threads || 0), 0) !== discussionArchive.review_threads.length) errors.push('Review-thread inventory count mismatch.');
    if (discussionCapture.review_endpoints_checked_for_prs !== expectedPrs.size || discussionCapture.review_endpoint_prs_not_yet_checked !== 0 || discussionCapture.complete_review_history !== true) errors.push('Repository PR review endpoint inventory is not marked complete.');
  }
  const ids = new Set();
  for (const d of data.decisions.records) {
    if (!d.id || ids.has(d.id)) errors.push('Missing or duplicate decision ID: ' + d.id);
    ids.add(d.id);
    if (!d.title || !d.decision || !d.motivation || !d.evidence || !d.evidence.length) errors.push('Decision incomplete: ' + d.id);
    for (const e of d.evidence || []) if (e.kind === 'commit') { if (!/^[0-9a-f]{40}$/i.test(e.ref || '')) errors.push('Invalid commit evidence SHA: ' + d.id); else if (!seen.has(e.ref)) errors.push('Commit evidence is not present in the captured archives: ' + d.id + ' ' + e.ref); }
    if (!data.decisions.status_vocabulary.includes(d.status)) errors.push('Invalid decision status: ' + d.id);
    if (!data.decisions.attribution_vocabulary.includes(d.attribution)) errors.push('Invalid attribution: ' + d.id);
  }
  const legacyIds = new Set(data.decisionLogSnapshot.snapshot.records.map((d) => d.id));
  for (const d of data.decisions.records) {
    if (d.superseded_by && !ids.has(d.superseded_by) && !legacyIds.has(d.superseded_by)) errors.push('Unknown successor: ' + d.superseded_by);
    for (const related of d.related_decision_ids || []) if (!ids.has(related) && !legacyIds.has(related)) errors.push('Unknown related decision: ' + related);
  }
  for (const p of data.history.historical_phases) if (!p.id || !p.title || !p.evidence.length) errors.push('Incomplete historical phase.');
  for (const p of data.research.principles) if (p.decision_ref && !ids.has(p.decision_ref)) errors.push('Unknown decision reference: ' + p.decision_ref);
  return { errors, commitCount: seen.size, mainCommitCount: commits.length, developmentCommitCount: devCommits.length, uniqueCommitCount: seen.size, pullRequestCount: data.pullRequestArchive.records.length };
}
function mdTable(rows) {
  return rows.map((r) => '| ' + r.map((v) => String(v == null ? '' : v).replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ') + ' |').join('\n');
}
function renderResearch(data) {
  const h=data.history, d=data.decisions, r=data.research, refs=data.repositoryRefsArchive, commentsArchive=data.discussionCommentsArchive, mainCommits=data.commitArchives.flatMap(a=>a.records||[]), devCommits=data.developmentArchive.records||[], commits=mainCommits.concat(devCommits), prs=data.pullRequestArchive.records, disc=data.discussions, legacy=data.decisionLogSnapshot.snapshot.records, audits=data.auditCatalogSnapshot.snapshot.audits;
  const sorted=commits.slice().sort((a,b)=>(a.author.date||'').localeCompare(b.author.date||''));
  const merged=prs.filter(p=>p.merged_at).length, open=prs.filter(p=>p.state==='open').length;
  const commentCount=disc.discussions.reduce((n,x)=>n+x.comments.length,0);
  const milestonePrs=prs.filter(p=>/architecture|audit|roadmap|strategy|contract|traceability|quality|research|vendor|compatibility|data|compute|ml|geospatial|series|ai|autonom|layer|interoperab|runtime|web platform|ecmascript|node/i.test(p.title)).sort((a,b)=>a.number-b.number);
  const phaseText=h.historical_phases.map(p=>'### '+p.id+' — '+p.title+'\n\n'+p.themes.map(t=>'- '+t).join('\n')+'\n\n**Evidence:** '+p.evidence.join(', ')+'.  \n**Status:** '+p.status+'.').join('\n\n');
  const decisionText=d.records.map(x=>'### '+x.id+' — '+x.title+'\n\n**Status:** '+x.status+'. **Attribution:** '+x.attribution+'.\n\n**Decision.** '+x.decision+'\n\n**Motivation.** '+x.motivation+'\n\n**Alternatives.** '+x.alternatives.join('; ')+'\n\n**Evidence.** '+x.evidence.map(e=>e.kind+': '+e.ref+' — '+e.detail).join(' ')+'\n\n**Consequences.** '+x.consequences.join(' ')+(x.related_decision_ids&&x.related_decision_ids.length?'\n\n**Related decisions:** '+x.related_decision_ids.join(', ')+'.':'')+(x.superseded_by?'\n\n**Successor:** '+x.superseded_by+'.':'')).join('\n\n');
  const prRows=milestonePrs.map(p=>['[#'+p.number+']('+p.html_url+')',p.title,p.merged_at?'merged':p.state,p.head&&p.head.ref||'',p.changed_files||'']);
  return [
'# CrossJS: Project History, Architectural Decisions and AI-First Engineering Research',
'**Research status:** first comprehensive draft; evidence snapshot captured 2027-01-01.  \n**Repository:** [jslegers/crossjs](https://github.com/jslegers/crossjs)  \n**Principle:** preserve historical truth, current truth and unresolved interpretation as separate things.',
'## Abstract\n\nThis paper reconstructs the evolution of CrossJS from its repository history, pull-request records, selected review discussions and existing machine-readable audits. It treats CrossJS as both a software library and a research environment for AI-first engineering. The captured baseline contains **'+mainCommits.length.toLocaleString('en-US')+' main-branch commits plus '+devCommits.length+' development-branch commits ('+commits.length.toLocaleString('en-US')+' total)**, **'+prs.length+' pull requests** ('+merged+' merged, '+open+' open at capture), and '+commentCount+' comments/review records across selected high-value PR discussions. Complete commit messages and PR descriptions are preserved in machine-readable archives so a future repository reset does not erase their contents.',
'## 1. Scope and evidence\n\nThe research combines Git commit metadata and full messages, PR metadata and descriptions, selected PR discussion timelines, current architecture/decision/audit/roadmap records, and source-backed implementation, test, conformance and CI evidence.\n\nThe snapshot spans '+(sorted[0]&&sorted[0].author.date)+' to '+(sorted[sorted.length-1]&&sorted[sorted.length-1].author.date)+'. The development delta is captured through '+h.capture.development_branch_delta.captured_tip+' ('+h.capture.development_branch_delta.captured_tip_date+'). Git author metadata is not proof of human versus AI authorship. Attribution is made only where a direct instruction or explicit record supports it.',
'### Evidence archive\n\n- Complete main baseline commit messages: conformance/history/commit-history-main-001.json, commit-history-main-002.json and commit-history-main-003.json ('+mainCommits.length+' records).\n- Shared development branch delta: conformance/history/commit-history-dev-after-main-2027-01-01.json ('+devCommits.length+' additional records after the main baseline).\n- Current repository refs: conformance/history/repository-refs-2027-01-01.json ('+refs.branches.count+' branches, '+refs.tags.count+' tags, '+refs.releases.count+' releases at capture).\n- Complete PR descriptions and metadata: conformance/history/pull-request-history.json ('+prs.length+' records).\n- Selected discussions: conformance/history/key-pull-request-discussions.json ('+commentCount+' records across '+disc.discussions.length+' PRs).\n- Repository-wide discussion comments: conformance/history/repository-discussion-comments-2027-01-01.json ('+commentsArchive.issue_comments.length+' issue comments, '+commentsArchive.inline_review_comments.length+' inline review comments, '+commentsArchive.submitted_reviews.length+' submitted reviews and '+commentsArchive.review_threads.length+' review threads).\n- Curated synthesis: conformance/project-history.json, conformance/project-decisions.json and conformance/ai-development-research.json.\n- Baseline snapshots of the existing decision log and audit catalog: conformance/history/decision-log-snapshot-2027-01-01.json and conformance/history/audit-catalog-snapshot-2027-01-01.json.\n\nThis is a point-in-time snapshot, not a complete historical archive of deleted or abandoned refs, submitted PR reviews or review-thread resolution state.',
'## 2. Commit-message analysis\n\nThe captured main baseline has '+mainCommits.length+' unique commit records; a further '+devCommits.length+' development-branch commits are separately archived. Subject prefixes (main baseline): '+Object.entries(h.capture.commit_analysis.subject_prefix_counts).map(([k,v])=>k+'='+v).join(', ')+'. Keyword incidence (non-exclusive): '+Object.entries(h.capture.commit_analysis.keyword_incidence).map(([k,v])=>k+'='+v).join(', ')+'. These are descriptive counts, not measures of engineering value or authorship. Recorded Git identities: '+Object.entries(h.capture.commit_analysis.git_author_identity_counts).map(([k,v])=>k+'='+v).join(', ')+'. The repeated Git author identity does not establish who actually authored each change.\n\nThe existing decision log contains '+h.capture.existing_decision_log.records+' records ('+Object.entries(h.capture.existing_decision_log.status_counts).map(([k,v])=>k+'='+v).join(', ')+'), while the audit catalog contains '+h.capture.audit_catalog.audits+' registered audits. The historical synthesis registry is additive and does not silently replace those existing records.\n\n'+ '## 3. Historical evolution\n\n'+phaseText,
'## 4. Architectural design choices\n\n'+decisionText,
'## 5. Existing decision-log baseline\n\nThe original decision log is preserved as an exact baseline snapshot. The following records remain separately authoritative in docs/DECISION-LOG.json pending a deliberate consolidation; they are not silently replaced by the historical synthesis above.\n\n'+mdTable([['ID','Title','Status'],...legacy.map(x=>[x.id,x.title||x.id,x.status])]),
'## 6. Audit catalog and evidence boundaries\n\nThe audit catalog makes each audit scope and non-proofs explicit. These are audit definitions, not claims that every check passed at the current head.\n\n'+mdTable([['Audit ID','Name','Command','Does not prove'],...audits.map(x=>[x.id,x.name,x.command,(x.doesNotProve||[]).join('; ')])]),
'## 7. Selected pull-request milestones\n\n'+mdTable([['PR','Title','State','Head branch','Changed files'],...prRows]),
'## 8. AI-first development as a research program\n\nCrossJS treats highly automated ChatGPT-first development through GitHub as a research objective. The hypothesis is that repository-native context, bounded work claims, deterministic tests, independent verification and durable evidence can reduce routine human intervention while preserving engineering quality. This is not a claim that the workflow is already fully autonomous or proven superior.\n\n'+r.principles.map(p=>'- **'+p.title+':** '+p.statement).join('\n')+'\n\nCandidate metrics include verified throughput, cycle time, human interventions, tool friction, collision rate, escaped defects, verification completeness, rework and evidence quality. No measured baseline is yet claimed.',
'## 9. Current architecture transition\n\nThe four-layer architecture (data/memory, numerical compute, ML interoperability and domain adapters) was a major consolidation step, not an eternal constraint. The six-layer env → compat → foundation → domain → interoperability → ecosystems logical architecture plus a layerless shared root is now accepted in DEC-ARCH-001. The physical source-tree migration remains incremental and evidence-gated; the current PR #197 is a draft migration plan, not proof that source relocation is complete. Its report-only auditor and provisional classifications must not be interpreted as proof of compliance. The initial report inventoried 903 runtime/native source files, provisionally classified 493, left 406 unclassified, identified 242 vendor/provenance review files and detected zero upward edges among currently classified modules. This is not a compliance claim because the legacy util component remained unclassified; see the report artifact recorded in conformance/project-history.json.',
'## 10. Research limitations and confidence\n\n- The main-branch commit archive is complete for the captured 4,328-record baseline. A '+devCommits.length+'-record development-branch delta is captured through '+h.capture.development_branch_delta.captured_tip+' ('+h.capture.development_branch_delta.captured_tip_date+'); its own archive-creation commit and later commits are not included. The current-ref snapshot records '+refs.branches.count+' branches, '+refs.tags.count+' tags and '+refs.releases.count+' releases; deleted or abandoned refs are not recoverable from that point-in-time inventory.\n- All 197 PR descriptions and all '+commentsArchive.issue_comments.length+' repository issue comments are archived, along with '+commentsArchive.inline_review_comments.length+' inline review comment, '+commentsArchive.submitted_reviews.length+' submitted review and '+commentsArchive.review_threads.length+' review thread. Review endpoints were checked for '+h.capture.discussion_comments.review_endpoints_checked_for_prs+' PRs; only PR #120 returned a submitted review and review thread.\n- Historical phases are a first-pass synthesis. Exact commit evidence is mapped for '+h.capture.decision_commit_mapping.decisions_with_commit_evidence+' of '+h.capture.decision_commit_mapping.curated_decisions+' curated decisions ('+h.capture.decision_commit_mapping.commit_evidence_records+' commit references); full thematic review across all captured messages remains outstanding.\n- A merged PR proves integration, not that every proposal in its body became a permanent architectural rule.\n- Git identity does not establish whether an AI agent or a human authored a commit.\n- CI success is evidence only for the exact commit, workflow and checks actually run; skipped and continue-on-error checks are not equivalent to passes.',
'## 11. Repository reset preservation checklist\n\nBefore deleting or replacing the repository, verify that the archive includes every relevant branch and tag; full commit messages and parent relationships; PR descriptions, reviews, inline comments and issue comments; releases and tags; decision histories and status transitions; audit outputs and CI evidence; and external references needed to interpret decisions. Verify counts, unique identifiers, checksums and cross-references. The present snapshot is a strong first draft but is **not yet sufficient to certify a complete repository deletion**.',
'## 12. Next research work\n\n1. Finish commit-level thematic and decision mapping across the 4,328 main-baseline messages and '+devCommits.length+' captured development-branch messages.\n2. Capture the development archive creation commit and subsequent commits, then archive all remaining branches, tags, releases and PR discussions.\n3. Link every significant decision to exact commits, PR comments, source modules and tests.\n4. Integrate incremental history capture and documentation synchronization into the every-commit CI pipeline.\n5. Measure AI-first workflow baselines and compare process experiments.\n6. Update this research whenever architecture, roadmap or workflow decisions change.',
'## Appendix A. Machine-readable source of truth\n\nThe JSON registries under conformance/ are canonical structured research sources. This Markdown paper is generated from them. Commit and PR archives preserve original source records; the decision registry contains curated interpretation and provenance.'
].join('\n\n')+'\n';
}
function renderArchitecture(h,d) {
  const records=d.records.filter(x=>/architecture|zero-copy|native-first|compatibility surface|standards-derived/i.test(x.title));
  return '# CrossJS Architecture Evolution History\n\n**Generated from:** conformance/project-history.json and conformance/project-decisions.json.\n\n## Evolution timeline\n\n'+h.historical_phases.map(p=>'### '+p.id+' — '+p.title+'\n\n'+p.themes.map(t=>'- '+t).join('\n')+'\n\nEvidence: '+p.evidence.join(', ')+'. Status: '+p.status+'.').join('\n\n')+'\n\n## Architecture decisions\n\n'+records.map(x=>'### '+x.id+' — '+x.title+'\n\n**'+x.status+'** — '+x.decision+'\n\nEvidence: '+x.evidence.map(e=>e.ref).join(', ')+'.'+(x.related_decision_ids&&x.related_decision_ids.length?' Related decisions: '+x.related_decision_ids.join(', ')+'.':'')).join('\n\n')+'\n\n## Four-layer to layered transition\n\nThe four-layer model established a shared data and compute foundation with vendor-neutral domain adapters. The six-layer logical architecture is accepted; the physical source-tree migration remains incremental and evidence-gated. Environment/provider boundaries, language/platform compatibility, shared primitives, canonical domain semantics, interoperability formats and ecosystem compatibility are independently visible. Existing public exports and declarations must be preserved through facades unless an explicit breaking-change decision is made.\n';
}
function renderDecisionReference(d) {
  return '# CrossJS Design Decision Reference\n\n**Generated from:** conformance/project-decisions.json.\n\n'+d.records.map(x=>'## '+x.id+' — '+x.title+'\n\n- **Status:** '+x.status+'\n- **Attribution:** '+x.attribution+'\n- **Decision:** '+x.decision+'\n- **Motivation:** '+x.motivation+'\n- **Alternatives:** '+x.alternatives.join('; ')+'\n- **Evidence:** '+x.evidence.map(e=>e.kind+' — '+e.ref+': '+e.detail).join(' | ')+'\n- **Consequences:** '+x.consequences.join('; ')+(x.revisit_when&&x.revisit_when.length?'\n- **Revisit when:** '+x.revisit_when.join('; '):'')+(x.related_decision_ids&&x.related_decision_ids.length?'\n- **Related decisions:** '+x.related_decision_ids.join(', '):'')+(x.superseded_by?'\n- **Superseded by:** '+x.superseded_by:'')).join('\n\n')+'\n';
}
function renderMethodology(h,r) {
  return '# Historical Research Methodology\n\n**Generated from:** conformance/project-history.json and conformance/ai-development-research.json.\n\n## Evidence hierarchy\n\n1. Direct maintainer instructions and explicit decisions.\n2. Review comments and PR discussions.\n3. Merged PR descriptions and linked implementation evidence.\n4. Commit messages and parent relationships.\n5. Source code, tests, conformance fixtures, audit reports and CI results.\n6. Retrospective interpretation, clearly labelled as inference.\n\n## Attribution rules\n\nGit author/committer metadata records a Git identity, not the cognitive origin of a change. Do not infer human or AI authorship from the account name alone. Attribute maintainer direction only when supported by a direct statement. Label proposals as agent-proposed only where evidence identifies that origin; otherwise use unknown or repository-evidence.\n\n## Decision reconstruction\n\nFor each candidate decision, record stable ID, status, attribution, decision text, motivation, alternatives, evidence, consequences, dependencies, revisit conditions and successor decisions. Preserve prior status and chronology. Never retroactively describe a proposal as accepted merely because related code later appeared.\n\n## Snapshot completeness\n\nThe initial main-branch archive contains '+h.capture.commit_history.total_records+' commits across '+h.capture.commit_history.pages+' pages. A separate development-branch delta contains '+h.capture.development_branch_delta.total_records+' commits through '+h.capture.development_branch_delta.captured_tip_date+' (captured at immutable tip '+h.capture.development_branch_delta.captured_tip+', with explicit pagination and first-parent continuity verification); it excludes its own archive-creation commit and later commits. The PR archive contains '+h.capture.pull_request_history.total_records+' records. The repository-wide discussion snapshot contains '+h.capture.discussion_comments.issue_comments+' issue comments, '+h.capture.discussion_comments.inline_review_comments+' inline review comments, '+h.capture.discussion_comments.submitted_reviews+' submitted reviews and '+h.capture.discussion_comments.review_threads+' review threads. Review endpoints were checked for '+h.capture.discussion_comments.review_endpoints_checked_for_prs+' PRs; only PR #120 returned a submitted review and review thread.\n\n## Regeneration and verification\n\nRun node scripts/docs/project-history/generate.cjs to regenerate the publications, node scripts/docs/project-history/generate.cjs --check to detect drift, and node --test test/scripts/project-history.test.cjs for focused validation. The dedicated project-history GitHub Actions workflow runs the check and tests when relevant files change.\n\n## AI-first experiment method\n\n'+r.experimental_protocol.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n## Metrics and limitations\n\n'+r.metrics.map(m=>'- **'+m.id+'** ('+m.unit+'): '+m.caveat).join('\n')+'\n\nNo causal productivity claim should be made from isolated anecdotes. Record sample sizes, task mix, confounders and missing data.\n';
}
function generate(root=ROOT, checkOnly=false) {
  const history=readJson(root,'conformance/project-history.json');
  const decisions=readJson(root,'conformance/project-decisions.json');
  const research=readJson(root,'conformance/ai-development-research.json');
  const commitArchives=ARCHIVE_FILES.map(p=>readJson(root,p));
  const pullRequestArchive=readJson(root,'conformance/history/pull-request-history.json');
  const discussions=readJson(root,'conformance/history/key-pull-request-discussions.json');
  const developmentArchive=readJson(root,'conformance/history/commit-history-dev-after-main-2027-01-01.json');
  const repositoryRefsArchive=readJson(root,'conformance/history/repository-refs-2027-01-01.json');
  const discussionCommentsArchive=readJson(root,'conformance/history/repository-discussion-comments-2027-01-01.json');
  const decisionLogSnapshot=readJson(root,'conformance/history/decision-log-snapshot-2027-01-01.json');
  const auditCatalogSnapshot=readJson(root,'conformance/history/audit-catalog-snapshot-2027-01-01.json');
  const data={history,decisions,research,commitArchives,developmentArchive,repositoryRefsArchive,discussionCommentsArchive,pullRequestArchive,discussions,decisionLogSnapshot,auditCatalogSnapshot};
  const result=validateSnapshot(data);
  if(result.errors.length) throw new Error(result.errors.join('\n'));
  const outputs=new Map([
    ['docs/PROJECT-HISTORY-RESEARCH.md',renderResearch(data)],
    ['docs/ARCHITECTURE-EVOLUTION-HISTORY.md',renderArchitecture(history,decisions)],
    ['docs/DESIGN-DECISION-REFERENCE.md',renderDecisionReference(decisions)],
    ['docs/HISTORICAL-RESEARCH-METHODOLOGY.md',renderMethodology(history,research)]
  ]);
  for(const [p,content] of outputs) { const full=path.join(root,p); if(checkOnly) { if(!fs.existsSync(full) || fs.readFileSync(full,'utf8')!==content) throw new Error('Generated documentation is stale: '+p); } else { fs.mkdirSync(path.dirname(full),{recursive:true}); fs.writeFileSync(full,content); } }
  return {...result,outputs:Array.from(outputs.keys())};
}
if(require.main===module) {
  try { process.stdout.write(JSON.stringify(generate(process.argv[2] && process.argv[2]!=='--check'?path.resolve(process.argv[2]):ROOT,process.argv.includes('--check')),null,2)+'\n'); }
  catch(e) { process.stderr.write(e.stack+'\n'); process.exitCode=1; }
}
module.exports={validateSnapshot,renderResearch,renderArchitecture,renderDecisionReference,renderMethodology,generate};
