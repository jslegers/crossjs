'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const sourceRoot = path.join(root, 'src');
const components = ['es', 'web', 'node', 'util'];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : /\\.cjs$/.test(entry.name) ? [file] : [];
  });
}

function parse(block, file) {
  const lines = block.split('\\n').map(line => line.replace(/^\\s*\\* ?/, '').trimEnd());
  const tags = {};
  const description = [];
  let active;
  for (const line of lines) {
    const match = /^@([\\w]+)(?:\\s+(.*))?$/.exec(line);
    if (match) {
      active = match[1];
      (tags[active] ||= []).push(match[2] || '');
    } else if (active) {
      tags[active][tags[active].length - 1] += (tags[active][tags[active].length - 1] ? '\\n' : '') + line;
    } else if (line) description.push(line);
  }
  if (!tags.publicApi) return null;
  const relative = path.relative(root, file).replace(/\\\\/g, '/');
  const moduleName = tags.module?.[0] || relative.replace(/\\.cjs$/, '');
  return {
    title: tags.class?.[0] || tags.function?.[0] || tags.module?.[0] || path.basename(file),
    kind: tags.class ? 'Class' : tags.function ? 'Function' : 'Module',
    moduleName,
    source: relative,
    description: description.join(' ').trim(),
    params: tags.param || [],
    returns: tags.returns || [],
    examples: tags.example || []
  };
}

for (const component of components) {
  const directory = path.join(sourceRoot, component);
  const entries = walk(directory).flatMap(file => {
    const source = fs.readFileSync(file, 'utf8');
    return [...source.matchAll(/\\/\\*\\*([\\s\\S]*?)\\*\\//g)]
      .map(match => parse(match[1], file)).filter(Boolean);
  }).sort((a, b) => a.moduleName.localeCompare(b.moduleName) || a.title.localeCompare(b.title));

  const outputDir = path.join(directory, 'docs');
  fs.mkdirSync(outputDir, { recursive: true });
  let markdown = `# CrossJS ${component.toUpperCase()} — API reference\\n\\n`;
  markdown += '> Generated from public JSDoc in this component. Do not edit directly.\\n\\n';
  markdown += `Public API entries: ${entries.length}.\\n\\n`;
  for (const entry of entries) {
    markdown += `## ${entry.kind}: \`${entry.title}\`\\n\\n`;
    markdown += `**Module:** \`${entry.moduleName}\`  \\n**Source:** \`${entry.source}\`\\n\\n`;
    if (entry.description) markdown += `${entry.description}\\n\\n`;
    if (entry.params.length) markdown += `**Parameters**\\n\\n${entry.params.map(value => `- \`${value}\``).join('\\n')}\\n\\n`;
    if (entry.returns.length) markdown += `**Returns:** ${entry.returns.join(' ')}\\n\\n`;
    for (const example of entry.examples) markdown += `**Example**\\n\\n\`\`\`js\\n${example}\\n\`\`\`\\n\\n`;
  }
  const target = path.join(outputDir, 'API.md');
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== markdown) {
      console.error(`Generated component API documentation is stale: src/${component}/docs/API.md`);
      process.exitCode = 1;
    }
  } else {
    fs.writeFileSync(target, markdown);
  }
}
