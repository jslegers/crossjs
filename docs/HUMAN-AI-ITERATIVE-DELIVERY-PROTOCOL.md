# Human–AI iterative delivery protocol

**Status:** Adopted working protocol for all roadmap, architecture, implementation and research work.  
**Primary interface:** ChatGPT agents using the GitHub integration and repository-native artifacts.

## Purpose

CrossJS is both an enterprise-quality library and an empirical research project into highly automated, streamlined ChatGPT-first development with minimal routine human involvement. The default loop is **roadmap → executable first draft → evidence → human–AI dialogue → iterative production qualification**.

## The five-stage interaction loop

### 1. Document unambiguous roadmap milestones

Before implementation, create/refine a durable roadmap item specifying problem, outcome, scope, non-goals, layer ownership, contracts, dependencies, non-overlapping file scope, observable acceptance criteria, compatibility/platform/security/licensing/dependency constraints, validation plan, assumptions and risks. Split broad work into dependency-linked milestones. Keep Markdown roadmap and machine-readable work registry synchronized.

### 2. Implement a meaningful first draft

Proceed autonomously when repository evidence and accepted architecture provide sufficient direction. Implement actual working code, tests, examples or executable audits—not just more design documents. Exercise the intended contract end-to-end; include appropriate positive, negative and boundary tests; preserve public APIs unless approved otherwise; label provisional behavior honestly. Do not introduce unapproved dependencies, weaken security or perform irreversible actions.

### 3. Defer ordinary human review until the first draft exists

Do not ask the maintainer to review a roadmap-only proposal when a useful first draft can safely be built. Complete the first implementation and collect initial evidence before asking for ordinary design feedback.

Escalate earlier for legal/licensing, security/safety, data-loss, permission, irreversible external action, critical/high risk or consequential public-contract ambiguity. This sequencing rule does not waive governance.

### 4. Stimulate evidence-based human–AI dialogue

After the first draft, initiate a concise decision brief grounded in:
1. What was implemented and what remains provisional.
2. Actual source inspection, tests, smoke checks, interoperability experiments and benchmarks.
3. Assumptions confirmed, disproved or unknown.
4. Alternative designs with pros/cons for correctness, performance, maintenance, portability and security.
5. Workload/runtime/hardware results, including startup, allocation, transfer and synchronization costs where relevant.
6. Compatibility gaps, failure modes, platform differences and residual risks.
7. A recommendation and only the specific human decisions that materially affect direction.

Ask focused trade-off questions, not generic "what do you think?" questions. Separate facts, measurements, inferences and proposals. Never claim unrun tests or hypothetical benchmarks as evidence.

#### Multiple pure-JavaScript implementations

When the best pure-JS implementation is uncertain, define one interface and conformance contract, implement two or more independent alternatives, and run identical unit, smoke, differential, workload and interoperability tests. Benchmark representative small/medium/large workloads including warm-up, startup, memory/allocation and conversion costs. Compare maintainability, portability, correctness, failure behavior and API clarity as well as speed. Retain alternatives behind an internal strategy boundary until evidence supports selection; select per workload/runtime/hardware if no universal winner. Remove alternatives only after recording evidence and confirming feature coverage.

Optional WebAssembly, WebGPU, CUDA and native providers must additionally satisfy core dependency, optionality, provenance and fallback rules.

### 5. Iterate until production-ready, then repeat

Use dialogue outcomes to update code, tests, contracts, decisions and roadmap. Repeat implementation, verification and discussion until human and AI agree the milestone is production-ready.

Production readiness requires explicit contracts/known differences; passing applicable functional, negative, regression, CJS/ESM, runtime and platform tests; passing interoperability/differential tests for claimed integrations; reproducible representative benchmarks for performance claims; security/licensing/provenance/provider review; synchronized docs/declarations/exports/generated artifacts; independent review with no unresolved critical/high findings; and documented residual risks. Human–AI agreement does not authorize merge, release, deployment or publication. Those remain separate approval gates.

## Roles

**AI agent:** Own routine investigation, roadmap, first draft, tests, benchmarks, evidence, repairs and decision briefs. Recommend a path and explain why; be candid about uncertainty; never claim human agreement that has not been expressed.

**Human maintainer:** Set intent/constraints, challenge assumptions, choose consequential trade-offs and explicitly accept production readiness where required. Should not be asked to perform routine coding, source inventory or ordinary debugging that an agent can safely do.

**Independent reviewer:** Inspect the actual diff and evidence against the task contract; report severity, reproduction and concrete remediation.

## Safety and required artifacts

This protocol does not authorize merges/releases/deployments, breaking public API changes, security-policy changes, repository administration, permission/secret changes, irreversible external effects or acceptance of unresolved critical/high risk.

Retain a roadmap/work-registry entry, first-draft commit and changed paths, exact test/benchmark commands and results, human–AI decision brief or PR discussion, consequential decision-log updates, known differences, residual risks and production-readiness disposition.

Improve the protocol through small experiments on real milestones. Measure throughput, human intervention, rework, defect escape, verification quality and coordination overhead. Speed alone is not success.
