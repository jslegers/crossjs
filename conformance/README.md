# Conformance

## Test262 / WPT

Pinned in `suites.lock.json`. The ECMAScript feature-to-Test262 mapping is maintained in the `test262` metadata for each ECMAScript entry in the root `compatibility.json`; `run-test262.cjs` derives its feature list from that registry rather than maintaining a second hard-coded list.

The foundational Web API inventory is maintained in `web-platform-inventory.json`. It links Web feature IDs from `compatibility.json` to normative specifications, pinned WPT directories and audit priorities. `generate-web-platform-inventory.cjs` validates those references and generates `docs/WEB-PLATFORM-COMPATIBILITY.md`; both generation and stale-file verification are part of the standard docs/generated-artifact workflows.

Fetch then run:

```bash
npm run suites:fetch
npm run test:test262
npm run test:wpt
```

Release gates use `thresholds.json` (fail-closed).

## Browsers

```bash
npx playwright install chromium firefox webkit
npm run test:browser
npm run test:web:browser:matrix
```

## Runtimes

```bash
npm run test:runtimes   # Node + Deno/Bun if present + edge-approx
```
