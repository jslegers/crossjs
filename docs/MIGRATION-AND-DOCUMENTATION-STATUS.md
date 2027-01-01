# Migration and Documentation Track Status

**Point-in-time report · 2027-01-01 ~21:16 UTC · PR #197 · branch `dev/architecture-audit-quality`**

This document records the status of the two parallel workstreams on the shared development PR. It is an evidence-based snapshot, not a completion claim.

## Integration lane

| Item | Value |
|------|--------|
| Shared branch | `dev/architecture-audit-quality` |
| Open development PR | [#197](https://github.com/jslegers/crossjs/pull/197) (draft) |
| Base | `main` |
| Policy | One shared development branch and one open development PR |
| Registry | `docs/ROADMAP-WORK-REGISTRY.json` (restored; 57 work items; updated 2027-01-01T21:15:36Z) |

## Architecture migration track (ARCH-MIG)

### Done

- **ARCH-MIG-001** — Report-only architecture inventory and boundary auditor.
- **GRAPH-001** — Deterministic tracked-file JavaScript dependency graph with source-role classification.
- First inventory baseline: ~1 281 JS modules; ~449 runtime; hundreds still unclassified (especially legacy `util`).

### In progress (active claims — do not disturb)

- **ARCH-MIG-002** — Bottom-up module ownership inventory. Claim active under ChatGPT through ~22:15 UTC.
- **ARCH-MIG-003** — JavaScript internalization and non-JavaScript provider / provenance audit (Undici-from-vendor production path confirmed as a policy blocker). Claim active under ChatGPT through ~22:20 UTC.

### Available but gated

ARCH-MIG-004 through ARCH-MIG-014 remain available and correctly depend on 002/003 plus data/middle-layer contracts. Physical source-tree relocation, public API changes, and production dependency changes remain explicit non-goals.

### Soft blocker

- **MID-001** remains **blocked** on remaining DF-001 / ML-001 prerequisites (DATA-001–DATA-004 are done).

## Historical research and documentation track (HIST-001)

### Solid / done within current scope

- Machine-first archive structure and generated publications.
- Main-branch commit archive (4 328) + development-branch checkpoint (353).
- All 197 PR descriptions; repository-wide discussion inventory (**112** issue comments across nine PRs; review endpoints checked for all 197 PRs).
- Selected high-value discussion archive: **97** issue comments (`#155=10`, `#193=0`, `#195=13`, `#196=25`, `#197=49`).
- Decision-to-commit mapping remains **partial** (16 curated / 13 with commit evidence / 21 evidence records).
- DOC-GOV-001 / DOC-GOV-003 complete.

### Completeness fix landed

- `conformance/project-history.json` limitation text now matches the archives (**112** / **97**). Earlier draft text incorrectly said 103 / 88 in places.
- PR-history limitation softened now that the full review inventory exists.
- Reconstruction is **not** finished.

### Explicitly incomplete

- Other branches, tags, releases (capture: two branches, zero tags, zero releases).
- Full thematic review of 4 681 commit messages.
- Full decision→commit/PR/test mapping and live decision-log consolidation.
- Post-capture refreshes of comments/reviews.

### Claim state (as of registry 21:15:36Z)

- **HIST-001**: claimed by ChatGPT (expires ~22:45 UTC). Do not edit HIST-001 file scope while that lease is active.
- **SCI-001**, **TS-022**, **WEB-001**: **available** (stale leases released; prior progress retained).

## Coordination notes

- Grok discussion-count alignment for HIST-001 is on the branch (`project-history.json`).
- Incomplete registry placeholder writes from this session were superseded by a successful registry restore at 21:15:36Z.
- **Do not disturb:** QA-001, ARCH-MIG-002, ARCH-MIG-003, HIST-001 (active leases).
- Parallel work must keep file scopes disjoint; registry blob SHA is the optimistic concurrency token.

## Ordered next steps

1. **HIST-001 owner** — generator/test sync after discussion-count fix; continue partial provenance without inventing attribution; keep incompleteness warnings.
2. **ARCH-MIG-002 / 003** — leave to current owners until leases expire or they finish.
3. Available reclaim targets: SCI-001, TS-022, WEB-001 (and other available items with satisfied dependencies).
4. After 002+003: ARCH-MIG-004, then later L0–L5 milestones; MID-001 when DF/ML prerequisites land.

### Standing rules

- Claim via the registry (latest blob SHA) before editing.
- One shared branch, one open PR.
- Report-only enforcement until a later milestone ratchets it.
- Never describe historical reconstruction or architecture migration as complete while documented gaps remain.

## Related documents

- [Architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md)
- [Roadmap work registry](ROADMAP-WORK-REGISTRY.json)
- [Research index](RESEARCH-INDEX.md)
- [Core architecture](CORE-ARCHITECTURE.md)
- [Architecture evolution protocol](ARCHITECTURE-EVOLUTION-PROTOCOL.md)
- [Dependency internalization plan](DEPENDENCY-INTERNALIZATION-PLAN.md)
