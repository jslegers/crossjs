'use strict';

// Inserts maintained, runnable source examples into the generated API docs.
// The manifest supplies the module mapping and a short explanation for readers.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifestPath = path.join(root, 'src/util/examples/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const docs = ['docs/API.md', 'src/util/docs/API.md'];
const startMarker = '<!-- BEGIN GENERATED EXAMPLES: util.bigeasy -->';
const endMarker = '<!-- END GENERATED EXAMPLES: util.bigeasy -->';
const tick = String.fromCharCode(96);
const fence = tick.repeat(3);

function render(examples, docPath) {
  const relative = file => path.relative(path.dirname(path.join(root, docPath)), path.join(root, file)).split(path.sep).join('/');
  const lines = [
    startMarker,
    '#### Runnable examples',
    '',
    'The examples below are complete, executable programs. Each one introduces a practical use case, links to its maintained source file, and can be run from the repository root.',
    ''
  ];
  for (const example of examples) {
    const source = fs.readFileSync(path.join(root, example.file), 'utf8').trimEnd();
    const link = relative(example.file);
    lines.push(
      '##### ' + example.title,
      '',
      example.explanation,
      '',
      '**Source:** [' + tick + path.basename(example.file) + tick + '](' + link + ')  ',
      '**Run:** ' + tick + 'node ' + example.file + tick,
      '',
      fence + 'js',
      source,
      fence,
      ''
    );
  }
  lines.push(endMarker, '');
  return lines.join('\n');
}

function updateDocument(docPath, examples) {
  const absolute = path.join(root, docPath);
  let content = fs.readFileSync(absolute, 'utf8');
  const begin = content.indexOf(startMarker);
  if (begin >= 0) {
    const finish = content.indexOf(endMarker, begin);
    if (finish < 0) throw new Error('Unclosed generated example section in ' + docPath);
    content = content.slice(0, begin) + content.slice(finish + endMarker.length);
  }
  content = content.replace(/\n{3,}/g, '\n\n');
  const heading = '### Module: ' + tick + 'util.bigeasy' + tick;
  const start = content.indexOf(heading);
  if (start < 0) throw new Error('Missing ' + heading + ' in ' + docPath + '; regenerate API docs first.');
  const next = content.indexOf('\n### ', start + heading.length);
  const end = next < 0 ? content.length : next;
  const block = render(examples, docPath);
  const separator = docPath === 'src/util/docs/API.md' ? '' : '\n';
  return content.slice(0, end).replace(/\s*$/, '\n\n') + block + separator + content.slice(end).replace(/^\n+/, '');
}

let stale = false;
for (const docPath of docs) {
  const examples = manifest.examples.filter(example => example.module === 'util.bigeasy');
  const expected = updateDocument(docPath, examples);
  const absolute = path.join(root, docPath);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(absolute) || fs.readFileSync(absolute, 'utf8') !== expected) {
      console.error('Generated example documentation is stale: ' + docPath + ' (run npm run docs)');
      stale = true;
    }
  } else {
    fs.writeFileSync(absolute, expected);
  }
}
if (stale) process.exitCode = 1;
