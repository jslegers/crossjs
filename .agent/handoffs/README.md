# Repository-contained agent handoffs

CrossJS handoff capsules preserve contributor commits and research evidence in this repository. This is the canonical store; do not create or depend on a separate handoff repository, package, LFS service, object store or CI artifact.

## Create and verify

Run the repository-owned npm aliases from a CrossJS clone (or invoke the CLI directly):

```sh
npm run handoff:create -- \
  --task-id TASK-ID \
  --contributor AGENT-OR-SESSION-ID \
  --base BASE-COMMIT-SHA \
  --head HEAD-COMMIT-SHA \
  --artifact docs/research-record.md

npm run handoff:verify -- .agent/handoffs/records/TASK-ID/HANDOFF-ID
npm run handoff:recover -- .agent/handoffs/records/TASK-ID/HANDOFF-ID --into /path/to/clean-crossjs-clone

# Direct CLI equivalents:
node scripts/agent-handoff.cjs create \
  --task-id TASK-ID \
  --contributor AGENT-OR-SESSION-ID \
  --base BASE-COMMIT-SHA \
  --head HEAD-COMMIT-SHA \
  --artifact docs/research-record.md

node scripts/agent-handoff.cjs verify .agent/handoffs/records/TASK-ID/HANDOFF-ID
```

The create command writes a local capsule only. It never commits, pushes, merges, creates a branch or writes to main. Inspect the result, then commit the new capsule directory on the existing shared development branch using the normal development workflow. Do not edit an existing capsule; create a new handoff ID for each checkpoint or correction.

## Recover

After the capsule commit is present on the shared development branch, fetch it into a clean CrossJS clone and verify it there. Then recover its Git objects into an internal non-branch ref:

```sh
node scripts/agent-handoff.cjs recover \
  .agent/handoffs/records/TASK-ID/HANDOFF-ID \
  --into /path/to/clean-crossjs-clone
```

Recovery writes only refs/crossjs/handoffs/HANDOFF-ID in the target repository. It does not check out a branch or change the index/working tree. The integrator must review and integrate source changes through the shared development lane.

## Durability rule

A capsule in a local workspace is not durable. It becomes a repository checkpoint only after its files are committed and pushed to the shared development branch. A durable handoff is demonstrated by fetching the capsule in a clean clone, verifying its manifest/bundle/artifact hashes, and recovering the declared head commit. Never claim durability from a successful local create command.

## Security and retention

Do not include secrets, tokens, private keys, credentials or sensitive user data. Keep evidence compact and prefer reproducible recipes over large generated outputs. Preserve published capsules; corrections create new records. Lease expiry does not authorize deleting a capsule. The current schema is conformance/agent-handoff.schema.json and the implementation/tests are scripts/agent-handoff.cjs and test/scripts/agent-handoff.test.cjs.

The capability is an executable first draft. Its format and workflow remain provisional until exact-head tests, clean-clone recovery and a multi-contributor pilot establish correctness, portability and acceptable repository-growth costs.
