# Understanding CrossJS test reports

Use this page as a guide to the CI artifacts. The Markdown summaries are intended for review; JSON files retain the detailed data for scripts and tooling.

## Start here

1. Open `quality-summary.md` for the Node.js matrix, API checks and coverage.
2. Open `api-accuracy.md` to see whether public exports, feature metadata and JSDoc inventory agree.
3. Open `api-test-traceability.md` to inspect the mapping between public APIs and test files.
4. Use the suite-specific JSON and HTML coverage reports when investigating a failure.

## Status vocabulary

| Status | Meaning |
|---|---|
| **PASS** | The check ran and completed successfully. |
| **FAIL** | The check ran and reported a failure. |
| **NOT RUN** | No result was produced. This is never treated as a pass. |
| **MEASURED** | A metric was collected; it is not itself a pass/fail conformance result. |

## What each report tells you

| Report | Purpose |
|---|---|
| `api-accuracy.md` / `.json` | Package export targets, feature implementation paths, and public JSDoc inventory. |
| `api-test-traceability.md` / `.json` | Which test files are mapped to each API area, and whether those files exist. |
| `quality-summary.md` | High-level Node 18/20/22/24 test status and line/function/branch coverage. |
| `coverage/node-*/` | Detailed c8 text, JSON and HTML coverage for each Node version. |
| `test262-node*.json` | Test262 results for the corresponding Node version. |
| `wpt-*.json` and `wpt-summary.md` | WPT subtest results, harness errors and the limits of the selected runner. |
| `playwright-*.json` | Browser smoke-test results. |
| `performance-report.md` | Human-readable benchmark comparisons; use matching profiles and workloads. |

## Interpreting coverage

Coverage is a measure of executed source ranges, not a measure of code quality or specification compliance. Read line, function and branch coverage separately. A high percentage can still miss important input combinations, cancellation paths, cleanup behavior and host-dependent branches.

Compare percentages only when the source revision, Node version, include/exclude policy and test selection match. In particular, do not compare a browser module-import metric with Node behavioral coverage as if they were the same measurement.

## Interpreting conformance

A conformance count applies only to tests actually executed. Check the report's runtime/browser version, pinned suite revision, test-file kinds, skipped tests and harness errors. A test suite that did not run, timed out or failed to load is not evidence of compatibility.

API accuracy and API-to-test traceability are structural checks. They verify that declared APIs have implementation paths, documentation entries and mapped test files; they do not prove that the implementation behaves like the relevant standard.

## Local commands

```sh
npm run test:api
npm run test:traceability
npm run test:coverage
npm run report:quality
```

`report:quality` combines available JSON results into `reports/quality-summary.md`. Missing inputs are shown as **NOT RUN** rather than silently counted as successful.
