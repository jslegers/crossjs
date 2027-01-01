# RUNTIME-001: runtime correctness fixes

Apply on `dev/architecture-audit-quality`:

    git apply crossjs-runtime-fixes.patch

Suggested commit message:

    fix(runtime): EventSource stream end, parseISO days, mapLimit rejection, acronym casing

## Behavior changes
- `EventSource` discards an unfinished event at stream end and commits its ID only for complete events.
- `parseISO` throws `RangeError` for calendar days that don't exist.
- `mapLimit` starts no new work after a rejection. Calls already running still finish.
- `words` and the casing helpers (including `slugify`) now split acronyms: `HTTPServer` becomes `http-server`.

## Not changed
- `toDate` and `isValid` still accept impossible days such as `2027-02-30`.
- `parseISO` still accepts non-ISO strings that `Date` can parse.

## For other agents
`CHANGELOG.md` and `docs/ROADMAP-WORK-REGISTRY.json` are left untouched because WEB-001 claims them.
Record RUNTIME-001 (files as in the patch) with the commit SHA once applied.
Suggested changelog line: "Fixed EventSource truncated events, parseISO day rollover, mapLimit scheduling after rejection, and acronym word splitting."
