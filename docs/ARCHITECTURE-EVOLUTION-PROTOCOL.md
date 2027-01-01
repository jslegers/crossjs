# CrossJS architecture evolution protocol

**Purpose:** Ensure every future architectural change, addition or refinement is developed through a consistent, evidence-led process that is understandable to both humans and AI agents.

This protocol applies to changes in layers, layer ownership, dependency direction, shared facilities, public contracts, provider models, package boundaries, dependency policy, source organization, build/release architecture and development automation.

## 1. Principles

- Preserve the core architecture unless an approved decision explicitly changes it.
- Treat architectural additions as first-class design work, not incidental implementation details.
- Use the same process for additions and modifications; a new subsystem must not bypass existing contracts.
- Prefer small, reversible drafts and implementation evidence over speculative exhaustive design.
- Combine top-down design (desired responsibilities and guarantees) with bottom-up investigation (actual source, tests, imports, exports and runtime behavior).
- Record assumptions and unresolved questions rather than silently turning them into facts.
- Keep human review focused on consequential decisions; automate routine evidence gathering and validation.

## 2. Standard lifecycle

### Step 1 — Detect and classify the change

State whether the proposal is:
- A new architectural concept or layer.
- A change to an existing layer's responsibility.
- A new cross-cutting facility or shared primitive.
- A new provider/backend/runtime/platform.
- A new language, ecosystem, format or external integration.
- A dependency-policy or security change.
- A physical source/package/build reorganization.
- A development-process or AI automation change.

Identify affected documents, machine-readable registries, source modules, public exports, tests, workflows and roadmap items.

### Step 2 — Draft the proposal

Create a concise RFC/design draft containing:
- Problem, motivation and intended outcome.
- Scope and explicit non-goals.
- Proposed ownership and layer classification.
- Public/observable contracts and internal guarantees.
- Permitted dependencies and dependency direction.
- JavaScript internalization or non-JavaScript provider category.
- Runtime, OS, hardware, licensing, security and supply-chain implications.
- Alternatives considered and why they were not selected.
- Migration and backwards-compatibility considerations.
- Acceptance criteria and validation evidence.
- Open questions, provisional assumptions and revisit triggers.

Do not begin broad implementation until the draft is coherent enough to test.

### Step 3 — Top-down and bottom-up reconciliation

**Top-down pass:** define user-visible promises, responsibilities, contracts, boundaries, non-goals and dependency rules.

**Bottom-up pass:** inspect actual modules, import graph, package exports, declarations, tests, generated files, build scripts, runtime support and current implementation constraints.

**Reconciliation:** map each proposal to real code and evidence. Identify gaps, conflicts, cycles, misplaced ownership, duplicate semantics, hidden dependencies and migration risks. When parallel agents work in opposite directions, assign disjoint file scopes and reconcile findings before editing shared contracts.

### Step 4 — Evaluate and decide

Compare alternatives against:
- Correctness and observable compatibility.
- Performance on representative workloads.
- Maximum feature coverage.
- Interoperability and portability.
- Security, licensing and provenance.
- Build, packaging and maintenance cost.
- Testability and diagnosability.
- AI-agent comprehensibility and automation potential.
- Reversibility and migration impact.

Record consequential choices in synchronized `docs/DECISION-LOG.md` and `docs/DECISION-LOG.json`, with stable IDs, status, evidence, alternatives, consequences and revisit triggers. Architecture changes require explicit maintainer approval when they alter core invariants, public contracts, dependency policy or compatibility guarantees.

### Step 5 — Update authoritative design artifacts

Before or alongside implementation:
- Update [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md) if a core rule changes.
- Update [CHATGPT-CORE-ARCHITECTURE.md](CHATGPT-CORE-ARCHITECTURE.md) so agents receive the same rule.
- Update `conformance/core-architecture.json` for machine validation.
- Update relevant domain contracts and the architecture knowledge base.
- Update dependency/provenance registries and security/license records as applicable.
- Add a roadmap work item with dependencies, non-overlapping file scope and acceptance evidence.
- Add an ADR/decision record for consequential decisions.

Keep human-readable, agent-oriented and machine-readable representations synchronized. Do not let the JSON registry silently contradict the normative Markdown.

### Step 6 — Implement incrementally

- Preserve existing public exports and behavior unless an approved migration says otherwise.
- Prefer adapters, facades and staged migration over flag-day rewrites.
- Keep source ownership clear; avoid unrelated cleanup.
- Add tests with the implementation, not as a later promise.
- Internalize JavaScript dependencies before production use.
- Keep non-JavaScript providers optional and verify the fallback/absence path.
- Keep temporary exceptions explicit, narrow, owned, expiring and removable.

### Step 7 — Validate and review

Use the relevant combination of:
- Static dependency and architecture checks.
- Unit, integration, differential and conformance tests.
- CJS/ESM and Node/browser/worker runtime tests.
- Native provider, binary, OS and hardware matrix tests.
- Package export and production bundle audits.
- License/provenance/security review.
- Benchmarks with representative workloads and overhead accounting.
- Independent review against the RFC and core invariants.

Start new architectural enforcement in report-only mode when classification or resolver accuracy is immature. Ratchet to blocking CI only when findings are reliable and false-positive behavior is understood.

### Step 8 — Close the loop

Record:
- Exact commit and PR.
- Acceptance criteria disposition.
- Commands, test runs, benchmarks and artifact references.
- Independent review findings and repairs.
- Unrun checks and why.
- Residual risks, temporary exceptions and follow-up work.
- Whether the architectural hypothesis was supported by evidence.

Update the roadmap and machine-readable registries. Do not merge or release without explicit authorization.

## 3. Required outputs by change size

| Change size | Minimum design artifacts |
|---|---|
| Local implementation within established contract | Task specification, tests, relevant docs |
| New module/subsystem | Module contract, ownership/layer record, dependency and test plan |
| New provider/backend/language/format | Provider/compatibility profile, dependency/provenance record, parity/fallback plan, platform matrix |
| Cross-layer or public contract change | RFC, synchronized decision log, architecture registry update, migration and compatibility plan |
| Core architecture/dependency-policy change | Full top-down/bottom-up RFC, maintainer decision, synchronized human/agent/machine docs, CI audit and migration plan |
| AI workflow/automation change | Workflow design, threat/permission model, baseline metrics, evaluation protocol, rollback plan and audit evidence |

## 4. Definition of done

An architecture change is not complete until:
- The proposal and rationale are documented.
- Top-down requirements have been reconciled with bottom-up source evidence.
- Ownership, dependency direction and non-goals are unambiguous.
- Human, agent and machine-readable artifacts agree.
- Relevant tests and static checks exist and have been run or explicitly marked unavailable.
- Security, licensing, dependency and migration implications are addressed.
- Independent review has no unresolved critical/high findings.
- Roadmap, decision log and PR evidence are updated.
