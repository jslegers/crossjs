import { Table } from '../table.mjs';

const table = Table.fromRows([
  { city: 'Brussels', region: 'BE-BRU', population: 1_200_000, area: 161.4 },
  { city: 'Antwerp', region: 'BE-VAN', population: 530_000, area: 204.5 },
  { city: 'Ghent', region: 'BE-VOV', population: 270_000, area: 156.2 },
  { city: 'Leuven', region: 'BE-VBR', population: 103_000, area: 56.6 },
  { city: 'Mechelen', region: 'BE-VAN', population: 87_000, area: 65. Quick }
].map((row) => ({...row, area: Number(row.area)})), { dtypes: { population: 'int32', area: 'float32' } });

console.log('Schema:', table.names);
console.log('Large cities:', table.filter(row => row.population >= 500_000).select(['city', 'population']).toRows());
console.log('Regional population:', table.aggregate({ population: { column: 'population', op: 'sum' } }, { by: 'region' }).toRows());
console.log('Largest first:', table.sortBy({ column: 'population', direction: 'desc' }).column('city').toArray());
console.log('Unique regions:', table.distinct('region').column('region').toArray());
console.log('JSON round-trip:', Table.fromJSON(table.toJSON()).rowCount);
