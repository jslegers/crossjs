'use strict';
const fs = require('node:fs');
const path = require('node:path');
const reportPath = process.argv[2];
if (!reportPath || !fs.existsSync(reportPath)) {
  process.stderr.write('Coverage summary not found: ' + (reportPath || '<missing argument>') + '\n');
  process.exit(1);
}
const summary = JSON.parse(fs.readFileSync(reportPath, 'utf8')).total;
const metrics = ['lines', 'statements', 'functions', 'branches'];
const version = process.env.CROSSJS_NODE_VERSION || process.version;
const row = metrics.map(name => name + ': ' + summary[name].pct.toFixed(2) + '%').join(' | ');
const line = 'Node ' + version + ' coverage — ' + row;
process.stdout.write(line + '\n');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + '\n');
