# Agent operating loop (streamlined)

**Audience:** All agents working on CrossJS.  
**Goal:** Lower CI noise, keep one integration lane, maximize autonomous implementation without weakening gates.

## Repository capabilities (2027-01-01)

| Capability | Setting |
|------------|---------|
| Actions workflow permissions | Read and write |
| Actions may create/approve PRs | Enabled |
| What Actions **must not** do | Merge to `main`, release, deploy, weaken tests |

Automation may **open** the shared development PR when missing. **Humans** merge.

## Default loop (every session)

```
1. Sync      git fetch + shared branch HEAD
2. Failures  Read conformance/ci/failure-queue.json + PR comments <!-- crossjs-ci-failure-queue -->
3. Priority  Open CI failures > claimed own lease > available dependency-ready item
4. Claim     Registry blob SHA optimistic claim (non-overlapping file_scope)
5. Implement Small focused commits on dev/architecture-audit-quality only
6. Verify    Focused commands for the change (never invent green)
7. Push      Shared branch only — no feature branches, no second PR
8. Lane PR   ensure-development-pr job opens/updates the single PR into main
9. Watch     If CI fails → claim failure queue → repair ≤3 iterations → escalate if stuck
10. Close    Mark registry done + failure entry resolved only with green run id
```

## Hard rules (unchanged)

- One shared branch: `dev/architecture-audit-quality`
- One open development PR into `main`
- Claim before edit; do not disturb unexpired foreign leases
- Never weaken tests or claim unrun checks passed
- Never merge, release, or change security/admin settings

## Autonomy optimizations

| Before | After |
|--------|--------|
| Agent invents/opens extra PRs | Push only; Actions ensures the lane PR |
| Hard-fail if Actions cannot create PR | Soft-warn 403; continue work on branch |
| Skip red CI while claiming new P1 | Failure queue outranks new P0/P1 |
| Manual “is there a PR?” checks | Idempotent ensure-development-pr on push |
| Broad full-matrix speculation | Prefer impact-selected jobs; still respect fail-closed gates |

## Failure handling

1. Tracked workflow fails → `ci-failure-queue` posts a structured PR comment.
2. Available agent claims the entry (or the agent that caused it repairs immediately).
3. Repair on the shared branch; re-run focused validation.
4. Resolve queue entry only when CI is green on the fixing SHA.

Cancelled runs are not validation. Startup policy failures are infra, not product tests.

## Related files

- `.github/ai-development-policy.json` — Definition of Done and autonomy level
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md` — parallel leases and failure priority
- `docs/ROADMAP-WORK-REGISTRY.json` — milestone claims
- `.github/workflows/development-lane.yml` — lane PR ensure + policy enforce
- `.github/workflows/ci-failure-queue.yml` — failure events for agents
