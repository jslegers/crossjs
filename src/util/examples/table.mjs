import { Table } from '../table.mjs';

const table = Table.fromRows([
  { city:  'Brussels', population: 1_200_000, area: 161.4 },
  { city:  'Antwerp',  population:   530_000, area: 204.5 },
  { city:  'Ghent',    population:   270_000, area: 156.2 }
], { dtypes: { population: 'int32', area: 'float32' } });

console.log('Schema:', table.names);
console.log('Large cities:', table.filter(row => row.population >= 500_000).select(['city', 'population']).toRows());
console.log('Area column:', table.column('area').toArray());
console.log('JSON round-trip:', Table.fromJSON(table.toJSON()).rowCount);
