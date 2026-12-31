import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const inventoryPath = fileURLToPath(new URL('../../conformance/geospatial-compatibility-targets.json', import.meta.url));
const inventory = JSON.parse(readFileSync(inventoryPath, 'utf8'));

test('LuciadRIA and CesiumJS are co-primary geospatial targets', () => {
  const targets = new Map(inventory.targets.map(target => [target.id, target]));
  assert.equal(targets.get('luciad-ria').tier, 'primary');
  assert.equal(targets.get('cesiumjs').tier, 'primary');
  assert.equal(inventory.architecture.primaryTargets.length, 2);
});

test('ArcGIS and D3-geo are explicit additional compatibility targets', () => {
  const targets = new Map(inventory.targets.map(target => [target.id, target]));
  assert.equal(targets.get('arcgis-maps-sdk-js').tier, 'additional');
  assert.equal(targets.get('d3-geo').tier, 'additional-focused');
  assert.match(targets.get('d3-geo').notes, /not a GIS map framework/);
});

test('D3-geo capabilities include projections, spherical math, streams and paths', () => {
  const d3 = inventory.targets.find(target => target.id === 'd3-geo');
  for (const required of ['spherical GeoJSON operations', 'geographic projections and inversion', 'geoStream transforms', 'geoPath SVG/Canvas output']) {
    assert.ok(d3.role.includes(required), 'missing D3-geo role: ' + required);
  }
  const projection = inventory.capabilityDomains.find(domain => domain.id === 'projection-and-streams');
  assert.ok(projection.targets.includes('d3-geo'));
  const path = inventory.capabilityDomains.find(domain => domain.id === 'geographic-path-rendering');
  assert.deepEqual(path.targets, ['d3-geo']);
});

test('geospatial target matrix keeps shared core separate from vendor facades', () => {
  assert.match(inventory.architecture.principle, /vendor-neutral geospatial core/);
  assert.equal(inventory.architecture.cleanRoom, true);
  assert.deepEqual(inventory.architecture.runtimeDependencies, []);
  assert.ok(inventory.interoperabilityRules.some(rule => /lowest-common-denominator/.test(rule)));
  assert.ok(inventory.interoperabilityRules.some(rule => /RFC 7946 GeoJSON, D3 spherical GeoJSON semantics, ESRI geometry JSON/.test(rule)));
});

test('compatibility targets and capability domains have valid explicit statuses', () => {
  const ids = new Set(inventory.targets.map(target => target.id));
  assert.equal(ids.size, inventory.targets.length);
  for (const target of inventory.targets) {
    assert.ok(target.reference.startsWith('https://'));
    assert.equal(target.facade, 'planned');
    assert.equal(target.implementationStatus, 'planned');
  }
  for (const domain of inventory.capabilityDomains) {
    assert.ok(domain.core.startsWith('util.'));
    assert.ok(domain.targets.length > 0);
    for (const target of domain.targets) assert.ok(ids.has(target), domain.id + ':' + target);
  }
});
