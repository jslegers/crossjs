'use strict';

// Only the ESM and CommonJS runs exercise CrossJS polyfills. Native results
// are retained as a host-runtime baseline and do not gate the polyfill run.
function polyfillExitCode(summary) {
  for (const variant of ['esm', 'cjs']) {
    const totals = summary && summary[variant];
    if (
      !totals ||
      !Number.isInteger(totals.total) ||
      totals.total <= 0 ||
      !Number.isInteger(totals.failed) ||
      totals.failed > 0
    ) return 1;
  }
  return 0;
}

if (require.main === module) {
  try {
    process.exitCode = polyfillExitCode(JSON.parse(process.argv[2] || '{}'));
  } catch (_) {
    process.exitCode = 2;
  }
}

module.exports = { polyfillExitCode };
