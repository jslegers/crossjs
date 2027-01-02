'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const source = path.join(root, 'src', 'foundation', 'feature-registry.json');
const registry = JSON.parse(fs.readFileSync(source, 'utf8'));
const cjs = "'use strict';\nconst registry = "+JSON.stringify(registry,null,2)+";\nfor (const entry of Object.values(registry)) { if (entry.globals) Object.freeze(entry.globals); if (Array.isArray(entry.native)) Object.freeze(entry.native); Object.freeze(entry); }\nmodule.exports = Object.freeze(registry);\n";
const esm = "const registry = "+JSON.stringify(registry,null,2)+";\nfor (const entry of Object.values(registry)) { if (entry.globals) Object.freeze(entry.globals); if (Array.isArray(entry.native)) Object.freeze(entry.native); Object.freeze(entry); }\nObject.freeze(registry);\nexport { registry };\nexport default registry;\n";
const loaders = "export const loaders = Object.freeze({\n"+Object.entries(registry).filter(([,entry])=>entry.status==='implemented'&&entry.esm).map(([name,entry])=>"  "+JSON.stringify(name)+": () => import("+JSON.stringify(entry.esm)+")").join(",\n")+"\n});\n";
const outputs = [
  ['src/foundation/feature-registry.cjs', cjs],
  ['src/foundation/feature-registry.mjs', esm],
  // Legacy util JSON is a generated mirror; foundation JSON is the sole source of truth.
  ['src/util/runtime/feature-registry.json', JSON.stringify(registry, null, 2)+'\\n'],
  ['src/util/runtime/feature-registry.cjs', "'use strict';\\n// GENERATED compatibility facade. Canonical registry: src/foundation/feature-registry.json.\\nmodule.exports = require('../../foundation/feature-registry.cjs');\\n"],
  ['src/util/runtime/feature-registry.mjs', "// GENERATED compatibility facade. Canonical registry: src/foundation/feature-registry.json.\\nimport registry from '../../foundation/feature-registry.mjs';\\nexport { registry };\\nexport default registry;\\n"],
  ['src/util/runtime/feature-loaders.mjs', loaders]
];
let stale = [];
for (const [file, content] of outputs) {
  const target = path.join(root, file);
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content) {
    if (process.argv.includes('--check')) stale.push(file);
    else fs.writeFileSync(target, content);
  }
}
if (stale.length) { console.error('Stale generated feature registry files: '+stale.join(', ')); process.exit(1); }
