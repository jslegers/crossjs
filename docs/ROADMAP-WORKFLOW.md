# Roadmap coordination protocol

This protocol lets agents in separate sessions coordinate work on one roadmap without duplicating milestones or creating competing development lanes.

## Strategic compatibility protocol

All ecosystem research, target prioritization, upstream compatibility profiling, implementation-independence rules, intermediate-representation convergence and 1.0.0 scope selection follow the [ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md).

Agents must treat upstream libraries as specifications of their public, observable behavior—not as templates for private implementation. Compatibility research may inspect upstream source to resolve behavior, but CrossJS internals must be independently designed and may differ radically where that improves performance, interoperability, portability or maintainability without violating the declared contract.

## Canonical coordination state

- Work items and leases: `docs/ROADMAP-WORK-REGISTRY.json`.
- Human-readable sequence and findings: `docs/CHATGPT-ENGINEERING-ROADMAP.md`.
- Verification evidence: `docs/TEST-RUN-LEDGER.md`.
- Integration target: the active shared development branch and its single open PR into `main`; inspect the current repository state before every task.

The JSON registry is the source of truth for claims. A prose mention in a chat, PR comment or local note is not a claim.

## Status lifecycle

- `available`: unclaimed and eligible when dependencies are done.
- `claimed`: owned by one agent/session with an unexpired lease.
- `blocked`: cannot proceed; include the blocker and the condition required to resume.
- `done`: acceptance criteria met and evidence/commit recorded.

A claim is **stale** when the current UTC time is later than `lease.expires_at`. Default lease is 90 minutes with a heartbeat every 30 minutes. Stale claims are candidates for reclamation, not proof that the previous agent has stopped. Before reclaiming, inspect the latest registry, branch commits and PR diff; contact the prior owner where practical.

## Claim and heartbeat protocol

1. Fetch the registry from the shared branch and retain the returned blob SHA.
2. Select one available item with completed dependencies and a non-overlapping file scope.
3. Set its status to `claimed`; record `owner`, unique `session_id`, `claimed_at`, `heartbeat_at`, `expires_at`, `branch` and `pr`.
4. Update the registry using the exact blob SHA fetched in step 1. This is optimistic concurrency control: if another agent updated the registry first, the write must be treated as a conflict. Refetch and re-evaluate; never force-update.
5. Do not start implementation until the claim write succeeds. Recheck recent commits and the live PR diff to avoid work already completed.
6. Renew the lease at least every 30 minutes, using a freshly fetched blob SHA.
7. On completion, set `done`, clear the active lease, and record commit SHA, changed paths, tests and evidence URLs. If pausing, set `available` or `blocked` and clear the lease.

## Parallelism and collision prevention

- Parallelize **disjoint work scopes**, not merely different task titles. Check `file_scope` overlap before claiming.
- One active claim per work item. Do not split one item across agents unless a parent item explicitly defines non-overlapping child items.
- Agents may perform read-only research in parallel, but must register an implementation claim before editing.
- Keep source edits within the claimed scope. If scope must expand, update the registry before touching the additional paths and check for conflicts.
- Serialize commits that update the same files or the shared branch ref. Disjoint edits can be prepared independently, but integration must be coordinated against the latest branch head.
- The registry itself is shared state. Every claim/heartbeat/completion update uses a fresh blob SHA; never have two agents edit it from stale copies.
- Avoid duplicate TODOs: search the registry by ID/title/scope before adding a work item. Give each new item a stable ID and explicit dependencies.

## TypeScript contract policy

Declarations describe the JavaScript runtime contract; they do not narrow it for convenience.

- Prefer precise generics, overloads, discriminated unions and structural interfaces when they reflect actual runtime behavior.
- Prefer `unknown` at untrusted or genuinely dynamic boundaries, with narrowing where the runtime supports it.
- Use `any` only when the runtime contract is intentionally unconstrained or cannot be expressed without materially lying about behavior (for example, some dynamic plugin/native interop surfaces). Keep the smallest possible scope and explain the reason in the declaration or adjacent policy.
- Do not replace runtime-supported values with `any` merely to make a fixture compile. Do not replace genuinely dynamic runtime behavior with a falsely narrow type.
- Avoid exporting implementation-only helper classes solely to satisfy declarations; structural public interfaces are acceptable when they match observable behavior.
- Keep compile-time assignability separate from behavioral conformance. Type tests cannot prove runtime semantics.

## Completion evidence

Every completed item records:
- exact commit SHA and changed paths;
- source evidence and contract decision;
- positive and negative fixtures/tests;
- exact CI run(s) for that SHA, or explicit `NOT RUN`;
- unresolved risks and follow-up IDs.

No item is marked done solely because code was written or a CI workflow was queued. Never merge the active development PR or create another branch/PR unless the maintainer explicitly authorizes it.
