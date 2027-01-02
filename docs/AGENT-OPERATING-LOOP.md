# Agent operating loop (streamlined)

**Audience:** All AI agents working on CrossJS (Grok, ChatGPT, Gemini, Claude, Copilot, DeepSeek, and peers).  
**Goal:** AI-owned development-lane delivery with low CI noise, one integration path, and **human ownership of production**.

## Ownership split (non-negotiable)

| Surface | Owner |
|---------|--------|
| **Development lane** (`dev/architecture-audit-quality`, design, implementation, tests, CI repair) | **AI agents** — first-class citizens |
| **Production** (`main`, merge, release, deploy, admin) | **Human** — must claim ownership |

Humans approve and revise **roadmap, architecture, and scope**. Agents own **implementation detail** on the development lane. See `docs/OWNERSHIP-AND-ROLES.md`.

## Repository capabilities

| Capability | Setting |
|------------|---------|
| Actions workflow permissions | Read and write |
| Actions may create/approve PRs | Enabled (development-lane PR only) |
| Merge to `main` / release / deploy | **Human only** |

Automation may **open** the shared development PR when missing. **Humans** merge.

## Default loop (every agent session)

```
1. Sync      git fetch + shared branch HEAD
2. Failures  Read conformance/ci/failure-queue.json + PR comments <!-- crossjs-ci-failure-queue -->
3. Priority  Open CI failures > claimed own lease > available dependency-ready item
4. Claim     Registry blob SHA optimistic claim (non-overlapping file_scope)
5. Design    Own the implementation approach within approved scope/architecture
6. Implement Small focused commits on dev/architecture-audit-quality only
7. Verify    Focused commands for the change (never invent green)
8. Push      Shared branch only — no feature branches, no second PR
9. Lane PR   ensure-development-pr job opens/updates the single PR into main
10. Watch    If CI fails → claim failure queue → repair ≤3 iterations → escalate if stuck
11. Close    Mark registry done + failure entry resolved only with green run id
12. Handoff  Prepare evidence for human roadmap/architecture review and eventual merge
```

Do **not** ask humans for routine implementation micro-decisions when evidence and adopted architecture suffice. Escalate only for consequential ambiguity or high residual risk.

## Hard rules

- One shared branch: `dev/architecture-audit-quality`
- One open development PR into `main`
- Claim before edit; do not disturb unexpired foreign leases
- Never weaken tests or claim unrun checks passed
- Never merge, release, or change security/admin settings
- Treat peer agents as equals in the lease/failure protocols

## Autonomy optimizations

| Anti-pattern | Preferred |
|--------------|-----------|
| Waiting for humans to specify file-level design | Agent owns implementation within scope |
| Opening feature PRs | Push only; Actions ensures the lane PR |
| Ignoring red CI to start a new P1 | Failure queue outranks new P0/P1 |
| Agent-initiated merge to main | Human merge only |

## Failure handling

1. Tracked workflow fails → `ci-failure-queue` posts a structured PR comment.
2. An available agent claims the entry (or the causing agent repairs immediately).
3. Repair on the shared branch; re-run focused validation.
4. Resolve queue entry only when CI is green on the fixing SHA.

Cancelled runs are not validation.

## Related files

- `docs/OWNERSHIP-AND-ROLES.md` — production vs development ownership  
- `.github/ai-development-policy.json` — Definition of Done and autonomy  
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md` — parallel leases and failure priority  
- `docs/ROADMAP-WORK-REGISTRY.json` — milestone claims  
- `.github/workflows/development-lane.yml` — lane PR ensure + policy enforce  
- `.github/workflows/ci-failure-queue.yml` — failure events for agents  
