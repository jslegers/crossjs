'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const aggregatePath = path.join(root, 'docs', 'API.md');
const aggregate = fs.readFileSync(aggregatePath, 'utf8');
const sections = aggregate.split(/(?=^### )/m);
const components = ['es', 'node', 'util'];

for (const component of components) {
  const entries = sections.filter(section => new RegExp('\\*\\*Source:\\*\\* `src/' + component + '/').test(section));
  const output = [
    `# CrossJS ${component.toUpperCase()} — API reference`,
    '',
    '> Generated from the aggregate public API reference and component source JSDoc. Do not edit directly.',
    '',
    `Public API entries: ${entries.length}.`,
    '',
    ...entries.map(section => section.trimEnd()),
    ''
  ].join('\\n');
  const target = path.join(root, 'src', component, 'docs', 'API.md');
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
      console.error(`Generated component API documentation is stale: src/${component}/docs/API.md`);
      process.exitCode = 1;
    }
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, output);
  }
}
