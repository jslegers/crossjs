import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const inventoryPath = fileURLToPath(new URL('../../conformance/luciad-api-symbol-inventory.json', import.meta.url));
const inventory = JSON.parse(readFileSync(inventoryPath, 'utf8'));

test('LuciadRIA symbol inventory is pinned to the current official reference release', () => {
  assert.equal(inventory.product, 'LuciadRIA');
  assert.equal(inventory.targetRelease, '2026.1.05');
  assert.equal(inventory.source.observedVersion, 'LuciadRIA (2026.1.05)');
  assert.match(inventory.source.moduleTree, /reference\/LuciadRIA\/tree\.html$/);
});

test('LuciadRIA inventory module and symbol counts are internally consistent', () => {
  assert.equal(inventory.complete, false, 'seeded inventory must not claim completeness');
  assert.equal(inventory.inventoryStatus, 'seeded-module-symbol-inventory');
  assert.equal(inventory.summary.modulesEnumerated, inventory.modules.length);
  const symbols = inventory.modules.flatMap(module => module.symbols);
  assert.equal(inventory.summary.symbolNamesEnumerated, symbols.length);
  for (const module of inventory.modules) {
    assert.ok(module.module.startsWith('@luciad/ria/'), module.module);
    assert.equal(module.enumeratedSymbolCount, module.symbols.length, module.module);
    assert.ok(module.symbols.length > 0, module.module);
    const names = module.symbols.map(symbol => symbol.name);
    assert.equal(new Set(names).size, names.length, 'duplicate symbol in ' + module.module);
  }
});

test('unimplemented Luciad symbols remain planned and carry no fabricated evidence', () => {
  for (const module of inventory.modules) {
    for (const symbol of module.symbols) {
      assert.equal(symbol.compatibilityStatus, 'planned', module.module + ':' + symbol.name);
      assert.equal(symbol.signatureStatus, 'not-yet-extracted', module.module + ':' + symbol.name);
      assert.equal(symbol.crossjsModule, null, module.module + ':' + symbol.name);
      assert.equal(symbol.crossjsExport, null, module.module + ':' + symbol.name);
      assert.deepEqual(symbol.tests, [], module.module + ':' + symbol.name);
    }
  }
});

test('Luciad compatibility inventory preserves clean-room and adapter boundaries', () => {
  assert.match(inventory.policy.implementation, /Clean-room/);
  assert.match(inventory.policy.architecture, /renderer adapters/);
  assert.ok(inventory.summary.excludedFromThisSeed.includes('LuciadRIA Toolbox'));
  assert.ok(inventory.summary.excludedFromThisSeed.includes('LuciadFusion server APIs'));
});
