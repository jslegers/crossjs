# CrossJS agent instructions

These instructions apply to the entire repository. Follow the nearest nested `AGENTS.md` if one is later added for a more specific area. These instructions complement `CONTRIBUTING.md`; they do not override explicit maintainer direction or repository policy.

## Mission and operating principles

CrossJS is an enterprise-quality, cross-platform compatibility/interoperability library and an empirical research project into safe, highly automated ChatGPT-first development through the GitHub integration. The normative six-layer architecture is in docs/CORE-ARCHITECTURE.md; the current src/es, src/node, src/web and src/util directories are legacy implementation layout, not the target architecture. Preserve native platform behavior, selective compatibility installation, side-effect-free imports, and shared canonical implementations across CommonJS and ESM.

Treat documented architecture and roadmaps as intent, not proof that a capability exists. Verify actual implementation and tests before describing behavior or claiming standards/ecosystem parity. Keep compatibility claims narrow and evidence-based.

Work AI-first: inspect, plan, implement, test, self-correct, and report. Do not ask a human to perform routine investigation, coding, or bug fixing that can be completed safely from repository evidence. Escalate only when requirements are ambiguous, a decision changes public/API/architecture contracts, permissions or secrets are needed, data could be lost, or verification cannot establish safety.

## Canonical records — no GitHub Issues

- Never create a GitHub Issue for any CrossJS purpose: tasks, bugs, audits, research, decisions, questions, coordination or handoffs.
- Never use issue comments as durable evidence, findings, decisions, progress records or handoffs. Existing files in `conformance/governance/issue-*.json` are historical archives only.
- Never require GitHub Issues access, issue state, labels, comments or webhooks in any workflow, test, build, governance check or agent process.
- Chat, model memory, transient agent context, tool output and PR discussions are not canonical project history. Persist material information in repository-owned machine-readable records first; add Markdown companions when useful. PR discussion may link to or summarize those records but must not replace them.
- If repository write access is unavailable, report the persistence gap explicitly and do not claim the material has been durably recorded or the task fully complete.
- Repository policy cannot stop an unrestricted GitHub user from opening an issue outside the project workflow; do not claim otherwise or introduce a host-side issue restriction as a required dependency.

## Autonomous work continuation and audit loop

- **Repository-first, low-noise communication (mandatory):** Chat is not the work log. Do not send routine progress narration, status-only messages, permission-seeking prompts, or repeated summaries while repository work can continue. Persist findings, decisions, blockers, work selection, implementation, and validation in the appropriate repository-owned records first; then continue the execution loop. Send a concise chat report only when a meaningful milestone is complete, a consequential human decision is genuinely required, or no autonomous work remains after the mandatory full audit. Do not ask the maintainer to restate or authorize routine actions already covered by policy. A chat report must not substitute for repository evidence.

- If an assigned work item is blocked by a dependency, active file-scope lease, workflow failure, unavailable environment or other constraint, do not idle while safe work remains. Record the precise blocker, preserve/renew or release the current lease according to the registry protocol, then select the next executable item in the repository's recommended priority order.
- Continue scanning in order: skip items whose dependencies are incomplete, whose required file scope overlaps an unexpired lease, whose required decision/permission is unavailable, or whose acceptance cannot be safely advanced. Record why each higher-priority candidate was skipped. Claim exactly one next item before editing; do not silently take over an active lease.
- Repeat this select → claim → inspect → implement → verify → record → select loop until the recommended execution order has no currently executable item. Do not stop merely because the current assignment is blocked or complete.
- When no work item is executable, perform a fresh repository audit rather than waiting: inspect migration/architecture gaps, dependency and ownership graphs, stale/expired claims, CI and failure queues, unowned or stale documentation/inventories, test/conformance gaps, runtime/vendor provenance and existing acceptance evidence. Register genuinely new work only with repository-grounded findings, explicit dependencies, non-overlapping file scope, acceptance criteria, validation plan, priority and evidence. Avoid duplicate or speculative tickets.
- **No-idle / human-input gate (mandatory):** Never stop, idle, or ask the maintainer for input while any issue can be repaired, any roadmap work item can be advanced, or any further evidence-based audit or safe improvement can be performed autonomously. This remains true when the current task is blocked, a workflow awaits approval, a secret/permission is unavailable, or another agent owns an overlapping file scope. Record the precise human-only blocker and continue with disjoint safe work.
- Ask for human input only after a fresh audit of the full execution order, failure queue, active leases, workflow state, migration/architecture gaps and available permissions establishes that **no issue remains to fix, no open work item can be advanced, and nothing else can be safely improved or verified autonomously**. A consequential contract decision, explicit authorization, unavailable secret/permission, destructive action or residual high risk may block that particular action, but it does not permit idling or escalation while unrelated safe work remains. Persist the blocker and the no-work-remains audit before asking.
- Persist every claim, lease renewal/release, skipped candidate and reason, work-item switch, audit finding, newly registered item, blocker, decision, implementation commit and exact-head validation in repository-owned machine-readable records; add or update Markdown companions when useful. Chat, memory, transient logs and PR discussion are not the system of record.

## Mandatory repository workflow

- Read `CONTRIBUTING.md`, `docs/AI-DEVELOPMENT.md`, `docs/HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md`, `docs/ARCHITECTURE-MIGRATION-PLAN.md`, `docs/CORE-ARCHITECTURE.md`, `docs/CHATGPT-CORE-ARCHITECTURE.md`, `docs/ARCHITECTURE-EVOLUTION-PROTOCOL.md` and `docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md` before roadmap or compatibility work. The core architecture is the governing foundation for every roadmap milestone.
- Use only the active shared development branch and its single open PR into `main`. Inspect the active development PR to identify the current shared branch; the branch name and PR number may change after a merge. Never create a feature branch, worktree branch, fork PR, or competing PR for normal work.
- Inspect the current branch, PR, working tree, recent commits, and relevant files before editing. Preserve all unrelated and in-progress changes.
- Coordinate overlapping work on the shared branch. Make focused, logically grouped commits with descriptive messages.
- Never rewrite shared history, force-push, reset away others' work, or overwrite unrelated edits.
- Never write commits to `main` under any circumstances. No AI agent may write to `main`; human contributors must not edit or push directly to `main` either. All changes must be documented, implemented, and fully validated on the shared development branch before a human maintainer merges the development PR. Follow `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md`.
- Do not merge, publish, deploy, release, change repository settings, or alter secrets/permissions unless explicitly authorized and the required tool permissions are available.

## Development-first promotion policy

Follow `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md` for every change. Before repository writes, compare the shared development branch against `main`; stop and synchronize through the development PR workflow if development is behind. Document scope and acceptance criteria first, implement only on development, validate there, and promote only through a human-approved PR after all applicable gates pass. Agents and automation must never write to `main`.

## Draft-first incremental design and decision traceability

Follow docs/HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md: document unambiguous milestones, implement a meaningful executable first draft, defer ordinary human roadmap/implementation review until initial draft evidence exists, then initiate structured human–AI dialogue about lessons, alternatives, trade-offs and actual test/benchmark/interoperability evidence. When pure-JS implementation choice is uncertain, prototype multiple alternatives behind one contract and compare them. Repeat until human and AI agree on production readiness. Escalate earlier only for legal, safety, security, permission, irreversible or consequential public-contract decisions. Draft-first never permits undocumented behavior or skipped validation.

Record consequential decisions in docs/DECISION-LOG.md and docs/DECISION-LOG.json with stable IDs, motivation, alternatives, evidence, status, consequences and revisit triggers. Keep both records synchronized. Draft choices are provisional and may change when implementation evidence warrants it. Follow docs/STRATEGY-EXECUTION-PROTOCOL.md for workstreams A–F.

## Task contract and Definition of Done

For each task, establish a written task specification before implementation. Use `.github/ai-development-policy.json` as the machine-readable source of required fields and completion gates.

At minimum, capture:
1. Problem and intended outcome.
2. Scope, affected surfaces, and explicit non-goals.
3. Observable acceptance criteria.
4. Compatibility/platform constraints and public API implications.
5. Tests and evidence required.
6. Risk level, migration/release implications, and unresolved assumptions.

If a task lacks essential information, inspect the repository and infer only what is safe and directly supported. Ask one focused question only when a consequential ambiguity cannot be resolved from existing evidence. Do not invent requirements or silently broaden scope.

A task is not complete merely because code was written or an AI reviewer approves it. Completion requires the applicable Definition of Done gates, passing executable checks, documented evidence, and no unresolved critical/high-severity finding. Mark unavailable, skipped, flaky, and not-run checks accurately; never report them as passing.

## Project commands

Use Node.js 18 or newer and npm. The following commands are defined in the root `package.json`:

- Full project validation: `npm test`
- Syntax lint: `npm run lint`
- Generated-artifact consistency and documentation verification: `npm run test:generated`
- API contracts: `npm run test:api`
- Audit integrity, traceability, runtime/declaration parity, and TypeScript contracts: `npm run test:traceability`
- TypeScript contracts alone: `npm run test:types`
- Runtime regression tests: `npm run test:node`
- Node parity tests: `npm run test:node-parity`
- ESM graph: `npm run test:esm`
- Web tests: `npm run test:web`
- Compatibility registry validation: `npm run test:compat`
- Examples: `npm run test:examples`
- Browser conformance: `npm run test:browser` (requires the browser tooling/environment)
- Release conformance gate: `npm run verify:release`

Choose the narrowest relevant tests during iteration, then run broader gates appropriate to the change. For cross-cutting changes, run `npm test` when the environment and time budget permit. Many scripts build generated/vendor artifacts; inspect generated diffs and retain only intentional, reproducible outputs. Do not claim a command passed unless it was actually executed and its exit status was successful.

## Implementation and architecture rules

- Follow `docs/CORE-ARCHITECTURE.md` and `conformance/core-architecture.json` as the normative cross-project architecture. Every roadmap milestone must identify its layer ownership, dependency direction, provider/dependency policy and contract impact.
- Treat `src/shared` as a layerless independent root only: shared modules may be imported by any layer but must not import any layer. Do not use shared as a dumping ground or dependency-rule escape hatch.
- `env` is below `compat`; hardware, OS, runtime, native binary and accelerator providers belong in `env`, while language-native components from any language belong in `compat`.
- Never introduce an external JavaScript production/runtime dependency. JavaScript code used in production must be internalized; `vendor/` is development-only staging and must never be imported or required by production artifacts.
- Non-JavaScript dependencies must be optional and either impossible to implement in JavaScript or significant accelerators with a complete pure-JavaScript fallback. Prefer supplied binaries; otherwise supply source when licensing permits. Record provenance, license, platform support and feature parity.
- Follow `docs/ARCHITECTURE-EVOLUTION-PROTOCOL.md` for every architectural addition or modification; synchronize human-readable, agent-oriented and machine-readable artifacts.

- Inspect the canonical implementation and both runtime entry points before changing shared behavior.
- Keep CommonJS and ESM behavior aligned where the package exposes both.
- Preserve browser/Node separation. Do not introduce Node-only imports into browser-reachable modules or browser globals into Node-only code without an explicit platform guard and tests.
- Prefer native platform implementations when available; polyfills and shims must match documented fallback semantics.
- Keep imports side-effect-free unless a module is explicitly an installer or registration entry point.
- Preserve existing public API names, signatures, exports, declarations, and compatibility guarantees unless the task explicitly authorizes a breaking change.
- Update TypeScript declarations, export maps, feature registries, API inventories, traceability catalogs, and docs when the changed public surface requires it.
- Treat memory ownership, mutability, lifetime, copying, transfer, synchronization, numeric precision, missing-vs-null semantics, ordering, and error behavior as explicit contracts. Do not imply zero-copy or native parity without evidence.
- Prefer focused changes over broad refactors. Avoid speculative abstractions and unrelated cleanup.

## Tests and evidence

- Add or update tests for every behavior change, including regression tests for fixed bugs.
- Prefer the repository's existing `node:test` patterns and nearby fixtures. Keep tests deterministic and isolated; avoid network dependence unless the test is specifically an integration/conformance test.
- Test both CommonJS and ESM where relevant, and test browser and Node environments when the changed surface is shared.
- Test edge cases: invalid inputs, boundary values, missing vs explicit null, duplicate labels/keys, ordering, resource cleanup, and failure paths where applicable.
- For compatibility claims, use the relevant conformance fixtures or reference implementation and state exactly what subset is covered.
- Never weaken, delete, skip, or loosen a failing test merely to obtain a green run. If a test is obsolete, prove why and replace it with an equivalent or stronger assertion.
- Do not fabricate fixtures, benchmark results, test output, coverage, or external reference evidence.

## Security and dependency boundaries

- Never commit credentials, tokens, private keys, personal data, or environment files containing secrets.
- Do not execute untrusted repository content with elevated privileges or expose secrets to pull-request code.
- Do not add a dependency unless the existing platform/repository facilities are insufficient. Explain the need, evaluate maintenance and license posture, pin versions consistently, and update lockfiles only when applicable.
- Treat network access, subprocess execution, filesystem access, dynamic code evaluation, deserialization, and native binaries as security-sensitive surfaces.
- Do not fetch or execute remote scripts as part of tests/builds without an established, pinned, integrity-checked project mechanism.
- Avoid changing CI permissions. Workflows should use least privilege and should not expose write-capable tokens to untrusted PR code.

## AI implementation and independent verification

- Separate implementation from verification when practical: a second agent or independent review pass should inspect the task contract, diff, tests, security boundaries, and compatibility claims.
- The reviewer must reason from the diff and independent evidence, not merely repeat the implementer's summary.
- The reviewer should report findings with severity, file/line references, impact, and a concrete correction. Findings must be fixed and checks rerun, or explicitly documented as accepted residual risk by an authorized maintainer.
- AI confidence, generated tests alone, or a successful build are not substitutes for independent checks.
- Do not fabricate an AI review, reviewer identity, approval, or status check. Until a dedicated review workflow exists, record the review as a manual/agent-assisted assessment, not an enforced GitHub gate.

## Completion report

For every task, report:
- What changed and why.
- Files and public surfaces affected.
- Exact validation commands run and their outcomes.
- Checks not run, with reasons.
- Independent review findings and their resolution/status.
- Remaining risks, assumptions, or follow-up work.
- The shared branch and existing PR receiving the commits.

Keep the report concise and evidence-based.

## Multi-agent roadmap coordination

- Before starting roadmap implementation, read `docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md`, `docs/ROADMAP-WORKFLOW.md` and `docs/ROADMAP-WORK-REGISTRY.json`.
- Claim exactly one available work item in the registry before editing. The registry claim is valid only after the GitHub update succeeds using the latest fetched blob SHA.
- Respect dependencies, file scopes, lease expiry and heartbeat rules. A stale claim must be checked against recent commits and the current PR diff before being reclaimed.
- Keep parallel implementation scopes disjoint. If a scope expands or overlaps another claim, stop and coordinate before editing.
- Record completion evidence and the exact commit SHA in the registry and test-run ledger. Never leave abandoned claims marked active.
- TypeScript declarations must accurately model the JavaScript runtime contract. Prefer generics, overloads, structural types and `unknown`; permit narrowly scoped, documented `any` where a more precise type would misrepresent intentionally dynamic runtime behavior. Do not distort runtime semantics to satisfy TypeScript.


## Autonomy policy

Before selecting or expanding work, read `.github/ai-development-policy.json` and follow its `autonomy` section. The current operating level is L2 (proactive), with bounded scope, low risk tolerance and strict evidence requirements. Routine dependency-ready work may be selected and completed without repeated maintainer prompts. The explicit approval gates in the policy always apply; the autonomy level does not grant permissions or authorize merges, releases, deployments, breaking API changes, security-policy changes or repository administration. Review autonomy calibration at each milestone; recommend changes, but do not silently increase permissions or thresholds.

## Idle-agent workflow-failure unblocking

- An agent is not to remain idle while repository workflow failures are blocking its assigned work or dependency chain. When an agent has no executable next step because its assigned work is blocked, or when it becomes otherwise idle, it must proactively inspect the repository-owned CI failure queue, recent workflow results for the shared development head, and the work registry's blocked/dependency relationships.
- Prioritize the failure whose repair most directly unblocks the agent's assigned work; otherwise select the highest-priority, highest-impact open workflow failure that unblocks the greatest amount of assigned work. Do not wait for a human to notice, triage, or reassign routine repair work.
- Claim the failure using the repository's optimistic-concurrency and lease protocol before editing. Record diagnosis, owner/session, affected jobs and work items, repair plan, evidence, and resolution in repository-owned machine-readable records; Markdown companions may explain the result. Do not use GitHub Issues, issue comments, PR discussion, chat, or memory as the canonical handoff.
- Repair autonomously within the failure's authorized file scope and existing task ownership. Respect active unexpired leases and single-owner file boundaries. If the repair overlaps another agent's active scope, coordinate a durable handoff or take a disjoint diagnostic/test/documentation slice; never overwrite or silently take over that agent's work.
- A workflow failure with no queue entry must be recorded in the repository-owned failure queue before downstream work relies on its diagnosis. A repair is resolved only after the affected checks are rerun on the resulting shared-development head and the evidence is recorded. Do not weaken tests, suppress failures, or claim unrun checks passed.
- If a blocker requires unavailable secrets/permissions, a consequential maintainer decision, or an unsafe/destructive action, record the exact blocker and evidence, leave it unresolved, and autonomously take another safe blocking failure where possible. Human escalation is reserved for the explicit approval gates; routine workflow repair must not require human involvement.
- Idle-agent repair does not authorize writes to `main`, new branches/PRs, merges, releases, deployments, repository administration, permission changes, or changes outside the agent's authorized scope.

## Ecosystem compatibility strategy

- Treat selected upstream libraries as specifications of public, observable APIs and behavior. Reproduce the declared interfaces and semantics; do not copy private properties, internal classes, data structures, memory layouts or algorithms merely to imitate upstream internals.
- Independently design CrossJS internals for performance, interoperability, portability, composability and maintainability. Compatibility constraints apply at the public boundary, not to private implementation choices.
- Keep compatibility surfaces, CrossJS-native APIs and CrossJS extensions distinguishable. A claimed optimization must preserve the observable contract or be exposed as an explicit extension/option.
- Follow `docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md` for target research, compatibility profiles, representation evaluation, 1.0.0 scope and audits.

## Durable audit, research and design records

Follow `docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md` for every audit, investigation, research effort, experiment, design exploration and architecture analysis. The repository—not chat history, PR discussion, transient tool output or agent memory—is the canonical durable record. Persist findings incrementally on the shared development branch before using them to support documentation, architecture or roadmap work. Preserve evidence, sources, methods, assumptions, alternatives (including rejected options), uncertainties and follow-up actions. Update the appropriate indexes/registries using their ownership and coordination process. A task producing meaningful research is not complete until its durable artifact path and commit are recorded; if write access is unavailable, explicitly report that persistence is outstanding.
