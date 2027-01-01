# Ownership and roles

**Status:** Adopted project policy · 2027-01-01  
**Purpose:** Separate **production ownership** (human) from **development-lane ownership** (AI agents).

## Two environments, two defaults

| Lane | Branch / surface | Default owner | Human role |
|------|------------------|---------------|------------|
| **Production** | `main`, releases, deployments, repo admin | **Human reviewer** | Must claim ownership of every production change: merge, release, deploy, security/admin |
| **Development** | `dev/architecture-audit-quality`, shared development PR, CI repair | **AI agents** (Grok, ChatGPT, Gemini, Claude, Copilot, DeepSeek, and peers) | Approve and revise **roadmap, architecture, scope, non-goals, risk**; do not routinely own implementation detail |

Production code on `main` is never “agent-owned.” Agents may prepare it on the development lane; a **human** always takes responsibility when it becomes production.

## Development lane — AI first-class citizens

On the shared development branch, agents **own the design-and-build process**, including:

- Turning approved roadmap items into task specs and acceptance criteria drafts
- Architecture exploration within adopted constraints (including multiple pure-JS alternatives when uncertain)
- Implementation, tests, audits, documentation, generated artifacts
- Inter-agent coordination (registry leases, failure queue, non-overlapping `file_scope`)
- CI diagnosis and repair loops (up to policy limits)
- Decision briefs and evidence packs for human review

Agents should **not** wait for humans to specify implementation details, file layouts, or routine debugging steps when repository evidence and adopted architecture are sufficient.

### Multi-agent peer set

Any capable agent integrated with this repository is a first-class development citizen. Coordination is **artifact-based** (registry, failure queue, PR discussion, decision log), not vendor-specific. No single agent brand is privileged over another for lease claims or CI repair.

## Human focus on the development lane

Humans primarily:

1. **Set and revise** roadmap priorities, scope, non-goals, and success metrics  
2. **Approve or challenge** architecture boundaries, public contracts, and risk posture  
3. **Resolve** consequential ambiguity agents escalate  
4. **Accept** production-readiness disposition before merge  
5. **Merge** development → `main` and authorize release/deploy  

Humans should **not** be the default owners of routine coding, test authoring, inventory, or ordinary CI repair on the development lane.

## Production lane — human ownership is mandatory

| Action | Owner |
|--------|--------|
| Merge development PR into `main` | Human |
| Release / tag / publish | Human |
| Deploy / production config | Human |
| Repository administration, secrets, permission changes | Human |
| Security-policy or license exceptions | Human |

GitHub Actions may **open** the development-lane PR. Actions and agents **must not** merge to `main`.

A human merge is an explicit claim: *this change is accepted as production code under human responsibility.*

## Escalation still applies

AI ownership of implementation does **not** waive escalation for:

- Legal / license risk  
- Security / safety risk  
- Data loss or destructive action  
- Consequential public-API or architecture breaks  
- Irreversible external side effects  
- Unrecoverable validation failure after the repair limit  

## Related

- `docs/AGENT-OPERATING-LOOP.md` — day-to-day agent loop  
- `docs/HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md` — roadmap → draft → evidence → dialogue  
- `.github/ai-development-policy.json` — machine-readable DoD and autonomy  
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md` — parallel agents and CI failure pickup  
