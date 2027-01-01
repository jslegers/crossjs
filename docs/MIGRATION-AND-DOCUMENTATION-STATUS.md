# Migration and Documentation Track Status

**Point-in-time report · 2027-01-01 · PR #197 · branch `dev/architecture-audit-quality`**

This document records the status of the two parallel workstreams on the shared development PR. It is an evidence-based snapshot, not a completion claim.

## Integration lane

| Item | Value |
|------|--------|
| Shared branch | `dev/architecture-audit-quality` |
| Open development PR | [#197](https://github.com/jslegers/crossjs/pull/197) (draft) |
| Base | `main` |
| Policy | One shared development branch and one open development PR |
| Registry | `docs/ROADMAP-WORK-REGISTRY.json` |

Work-item counts at original report time: **22 done · 7 claimed · 1 blocked · 26 available**.

## Architecture migration track (ARCH-MIG)

### Done

- **ARCH-MIG-001** — Report-only architecture inventory and boundary auditor.
- **GRAPH-001** — Deterministic tracked-file JavaScript dependency graph with source-role classification.
- First inventory baseline: ~1 281 JS modules; ~449 runtime; hundreds still unclassified (especially legacy `util`).

### In progress (active claims)

- **ARCH-MIG-002** — Bottom-up module ownership inventory (expanding the GRAPH-001 baseline). Claim active under ChatGPT session through ~22:15 UTC.
- **ARCH-MIG-003** — JavaScript internalization and non-JavaScript provider / provenance audit (executable report-only auditor started; Undici-from-vendor production path confirmed as a policy blocker). Claim active under ChatGPT session through ~22:20 UTC.

### Available but gated

ARCH-MIG-004 through ARCH-MIG-014 remain available. They correctly depend on completion of 002/003 and on data/middle-layer contract work. Physical source-tree relocation, public API changes, and production dependency changes remain explicit non-goals of the current draft.

### Soft blocker

- **MID-001** (joint middle-layer contract reconciliation) is **blocked**. Dependencies include completed DATA-001–DATA-004 plus DF-001 and ML-001. Until the remaining prerequisites are satisfied (or the dependency set is deliberately revised), MID-001 stays blocked. This does not stop independent migration, documentation, TypeScript, or CI work.

### Standing non-goals (still holding)

- No physical source-tree relocation.
- No production dependency addition or removal.
- No public API change.
- Architecture enforcement remains report-only until a later milestone explicitly ratchets it.

## Historical research and documentation track (HIST-001)

### Solid / done within current scope

- Machine-first archive structure and generated publications (project-history research paper, architecture-evolution history, design-decision reference, methodology).
- Complete main-branch commit archive (4 328 commits) plus a 353-commit development-branch checkpoint after that baseline.
- All 197 PR descriptions and metadata archived; repository-wide discussion inventory (112 issue comments, review endpoints checked across all PRs).
- Decision-to-commit mapping for a curated subset, with automated validation that cited SHAs exist in the archives.
- Dedicated generation/check scripts, focused tests, and a project-history GitHub Actions workflow.
- Documentation governance: DOC-GOV-001 and DOC-GOV-003 complete (authority registry, generator, integrity checks).

### Explicitly incomplete

- Other branches, tags, and releases (capture recorded two branches, zero tags, zero releases).
- Discussion material beyond the selected high-value set.
- Full consolidation of the live decision log with the historical snapshot.
- Any claim that historical reconstruction is finished, or that the repository is ready for deletion, is forbidden by the completeness warning in `docs/RESEARCH-INDEX.md`.

Entry points: [Research index](RESEARCH-INDEX.md), [Project history research](PROJECT-HISTORY-RESEARCH.md), `conformance/project-history.json`, HIST-001 in the work registry.

## Coordination notes and actions taken

- **Grok session (2027-01-01 ~21:05 UTC):** Reclaimed the expired **HIST-001** lease for continued historical documentation work (session `grok-hist001-20270101-2105`). Prior HIST-001 progress and archives are retained.
- **Stale claims identified:** SCI-001, TS-022, and WEB-001 leases were past expiry with no recent heartbeat. They should be treated as available for reclaim; prior progress notes remain in the registry for the next owner. Registry write for those three releases is recommended on the next registry-touching commit to avoid optimistic-concurrency conflicts with active ARCH-MIG/QA claims.
- **Active non-history claims (do not disturb):** QA-001, ARCH-MIG-002, ARCH-MIG-003, DOC-PUBLIC-BOUNDARY-001.
- Parallel claimed work must keep file scopes disjoint. The registry claim protocol remains the concurrency control.
- Full project CI and API-accuracy status are not yet established for every PR head; targeted suites for the auditor and history tooling have passed on multiple heads.

## Ordered next steps

### Immediate

1. **HIST-001 (Grok)** — close remaining in-scope completeness gaps (discussion coverage metrics, decision provenance alignment, generator/test consistency) while retaining the explicit incompleteness warning; keep machine-readable and generated publications synchronized.
2. **ARCH-MIG-002** (active claim) — finish the bottom-up ownership inventory so ARCH-MIG-004 can start.
3. **ARCH-MIG-003** (active claim) — complete the first provenance / internalization report, with explicit handling of the Undici vendor runtime path and `vendor/` package-allowlist policy blocker.

### Short horizon (after 002 + 003)

4. Claim **ARCH-MIG-004** (reconcile target ownership and migration order).
5. Unblock or re-scope **MID-001** once remaining DATA/DF/ML prerequisites are satisfied.
6. Keep TypeScript (TS-022 → TS-023/024/025) and QA-001 on a parallel, non-overlapping track.

### Later gated milestones

7. L0–L5 boundary establishment (ARCH-MIG-005 → 011).
8. Export/declaration preservation and enforcement ratchet (012–013).
9. Production-readiness qualification and close-out (014) — only after human review of evidence.

### Standing rules

- Claim via the registry (latest blob SHA) before editing.
- One shared branch, one open PR.
- Report-only enforcement until a later milestone ratchets it.
- Never describe historical reconstruction or architecture migration as complete while the documented gaps remain.

## Related documents

- [Architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md)
- [Roadmap work registry](ROADMAP-WORK-REGISTRY.json)
- [Research index](RESEARCH-INDEX.md)
- [Core architecture](CORE-ARCHITECTURE.md)
- [Architecture evolution protocol](ARCHITECTURE-EVOLUTION-PROTOCOL.md)
- [Dependency internalization plan](DEPENDENCY-INTERNALIZATION-PLAN.md)
