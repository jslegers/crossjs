# Human–AI iterative delivery protocol

**Status:** Adopted working protocol for all roadmap, architecture, implementation and research work.  
**Primary interface:** ChatGPT agents using the GitHub integration and repository-native artifacts.

## Purpose

CrossJS is both an enterprise-quality library and an empirical research project into highly automated, streamlined ChatGPT-first development with minimal routine human involvement. The default loop is **roadmap → executable first draft → evidence → repository-recorded decision brief → iterative production qualification**. Human dialogue is event-driven, not a mandatory pause or a per-milestone chat ritual.

## The five-stage interaction loop

### 1. Document unambiguous roadmap milestones

Before implementation, create/refine a durable roadmap item specifying problem, outcome, scope, non-goals, layer ownership, contracts, dependencies, non-overlapping file scope, observable acceptance criteria, compatibility/platform/security/licensing/dependency constraints, validation plan, assumptions and risks. Split broad work into dependency-linked milestones. Keep Markdown roadmap and machine-readable work registry synchronized.

### 2. Implement a meaningful first draft

Proceed autonomously when repository evidence and accepted architecture provide sufficient direction. Implement actual working code, tests, examples or executable audits—not just more design documents. Exercise the intended contract end-to-end; include appropriate positive, negative and boundary tests; preserve public APIs unless approved otherwise; label provisional behavior honestly. Do not introduce unapproved dependencies, weaken security or perform irreversible actions.

### 3. Do not make routine human review a workflow dependency

Do not ask the maintainer to review a roadmap-only proposal or routine implementation draft when useful work can safely proceed. Complete the first implementation, collect evidence, and record the decision brief in the repository. Continue autonomously through ordinary design and implementation choices. Escalate only for legal/licensing, security/safety, data-loss, permission, irreversible external action, critical/high risk or consequential public-contract ambiguity. This sequencing rule does not waive governance.

### 4. Record evidence and surface only consequential decisions

After the first draft, record a concise decision brief in the appropriate repository-owned decision, roadmap, or work-item record, grounded in:
1. What was implemented and what remains provisional.
2. Actual source inspection, tests, smoke checks, interoperability experiments and benchmarks.
3. Assumptions confirmed, disproved or unknown.
4. Alternative designs with pros/cons for correctness, performance, maintenance, portability and security.
5. Workload/runtime/hardware results, including startup, allocation, transfer and synchronization costs where relevant.
6. Compatibility gaps, failure modes, platform differences and residual risks.
7. A recommendation and any specific human decision that materially affects direction.

Do not stop implementation or ask the maintainer to review routine choices. Resolve ordinary trade-offs from accepted architecture, observable behavior, tests, and measured evidence; record assumptions and provisional decisions with revisit triggers. Surface a focused question only when a consequential choice cannot safely be resolved from repository evidence and blocks that particular action. Continue unrelated safe work while awaiting any required decision. Separate facts, measurements, inferences and proposals. Never claim unrun tests or hypothetical benchmarks as evidence.

#### Multiple pure-JavaScript implementations

When the best pure-JS implementation is uncertain, define one interface and conformance contract, implement two or more independent alternatives, and run identical unit, smoke, differential, workload and interoperability tests. Benchmark representative small/medium/large workloads including warm-up, startup, memory/allocation and conversion costs. Compare maintainability, portability, correctness, failure behavior and API clarity as well as speed. Retain alternatives behind an internal strategy boundary until evidence supports selection; select per workload/runtime/hardware if no universal winner. Remove alternatives only after recording evidence and confirming feature coverage.

Optional WebAssembly, WebGPU, CUDA and native providers must additionally satisfy core dependency, optionality, provenance and fallback rules.

### 5. Iterate autonomously; reserve human approval for consequential gates

Use implementation and verification evidence to update code, tests, contracts, decisions and roadmap. Repeat implementation and verification autonomously until the milestone satisfies its technical acceptance criteria. Request human review only for a consequential decision or an explicit production-readiness/merge/release gate; do not make routine human feedback a prerequisite for continuing other work.

Production readiness requires explicit contracts/known differences; passing applicable functional, negative, regression, CJS/ESM, runtime and platform tests; passing interoperability/differential tests for claimed integrations; reproducible representative benchmarks for performance claims; security/licensing/provenance/provider review; synchronized docs/declarations/exports/generated artifacts; independent review with no unresolved critical/high findings; and documented residual risks. Human–AI agreement does not authorize merge, release, deployment or publication. Those remain separate approval gates.

## Roles

**AI agent:** Own routine investigation, roadmap, first draft, tests, benchmarks, evidence, repairs and decision briefs. Recommend a path and explain why; be candid about uncertainty; never claim human agreement that has not been expressed.

**Human maintainer:** Set intent/constraints, challenge assumptions, choose consequential trade-offs and explicitly accept production readiness or promotion where required. Should not be asked to perform routine coding, source inventory, ordinary debugging, work selection or routine design review that an agent can safely do.

**Independent reviewer:** Inspect the actual diff and evidence against the task contract; report severity, reproduction and concrete remediation.

## Safety and required artifacts

This protocol does not authorize merges/releases/deployments, breaking public API changes, security-policy changes, repository administration, permission/secret changes, irreversible external effects or acceptance of unresolved critical/high risk.

Retain a roadmap/work-registry entry, first-draft commit and changed paths, exact test/benchmark commands and results, repository-owned decision brief, consequential decision-log updates, known differences, residual risks and production-readiness disposition. Chat and PR discussion are notifications only, never canonical evidence or a required handoff.

Improve the protocol through small experiments on real milestones. Measure throughput, human intervention, rework, defect escape, verification quality and coordination overhead. Speed alone is not success.
