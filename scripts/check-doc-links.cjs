'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const documents = [
  'docs/COMPONENTS.md',
  'docs/EXAMPLES.md',
  'src/es/docs/README.md',
  'src/es/docs/GUIDE.md',
  'src/es/examples/README.md',
  'src/node/docs/README.md',
  'src/node/docs/GUIDE.md',
  'src/node/examples/README.md',
  'src/util/docs/README.md',
  'src/util/docs/GUIDE.md',
  'src/util/examples/README.md',
  'src/web/docs/README.md',
  'src/web/docs/GUIDE.md',
  'src/web/examples/README.md'
];

function stripCodeFences(markdown) {
  return markdown.replace(/^\s*`{3,}[^\n]*\n[\s\S]*?^\s*`{3,}\s*$/gm, '');
}

function localTarget(document, destination) {
  const clean = destination.split('#', 1)[0].split('?', 1)[0];
  if (!clean || /^[a-z][a-z\d+.-]*:/i.test(clean) || clean.startsWith('//')) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(clean);
  } catch {
    decoded = clean;
  }
  return path.resolve(path.dirname(path.join(root, document)), decoded);
}

const failures = [];
let checked = 0;

for (const document of documents) {
  const absolute = path.join(root, document);
  if (!fs.existsSync(absolute)) {
    failures.push(document + ': documentation file is missing');
    continue;
  }

  const markdown = stripCodeFences(fs.readFileSync(absolute, 'utf8'));
  const links = markdown.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g);
  for (const match of links) {
    const raw = match[1].trim().replace(/^<|>$/g, '');
    const destination = raw.split(/\s+/, 1)[0];
    const target = localTarget(document, destination);
    if (!target) continue;
    checked++;
    if (!fs.existsSync(target)) {
      const line = markdown.slice(0, match.index).split('\n').length;
      failures.push(document + ':' + line + ': broken local link ' + destination);
    }
  }
}

if (failures.length) {
  console.error('Documentation link validation failed:');
  for (const failure of failures) console.error('  - ' + failure);
  process.exitCode = 1;
} else {
  console.log('Documentation links verified (' + documents.length + ' files, ' + checked + ' local links).');
}
