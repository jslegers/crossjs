import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import test from 'node:test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const postgresRoot = join(root, 'src/web/database/postgress');
const postgresNodeModules = join(postgresRoot, 'node_modules');
const dependencies = ['pg','pg-cursor','pg-logical-replication','pg-cloudflare','pg-connection-string','pg-pool','pg-protocol','pg-types','pgpass','eventemitter2','pg-int8','postgres-array','postgres-bytea','postgres-date','postgres-interval','split2','xtend'];

test('Node 18/20 use the pgoutput compatibility implementation and Node 22+ prefers upstream', async () => {
  const { supportsNativeLogicalReplication, loadLogicalReplication } = await import('../src/web/database/postgress/index.js');
  assert.equal(supportsNativeLogicalReplication('18.20.0'), false);
  assert.equal(supportsNativeLogicalReplication('20.0.0'), false);
  assert.equal(supportsNativeLogicalReplication('22.0.0'), true);
  for (const version of ['18.20.0','22.0.0']) {
    const implementation = await loadLogicalReplication(version);
    assert.equal(typeof implementation.LogicalReplicationService, 'function');
    assert.equal(typeof implementation.PgoutputPlugin, 'function');
  }
});

test('MySQL and MariaDB imports do not load PostgreSQL packages', () => {
  const script = [
    "import { createRequire } from 'node:module';",
    'const require = createRequire(import.meta.url);',
    "await import('./vendor/node_modules/@linked-db/linked-ql/src/clients/mysql/MySQLClient.js');",
    "await import('./vendor/node_modules/@linked-db/linked-ql/src/clients/mariadb/MariaDBClient.js');",
    "const loaded = Object.keys(require.cache).filter((path) => path.includes('/src/web/database/postgress/node_modules/'));",
    "if (loaded.length) { console.error(loaded.join(String.fromCharCode(10))); process.exit(1); }"
  ].join(' ');
  const result = spawnSync(process.execPath, ['--input-type=module','-e',script], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('PostgreSQL client resolves its driver from the isolated runtime tree', async () => {
  const { PGClient } = await import('../vendor/node_modules/@linked-db/linked-ql/src/clients/postgres/PGClient.js');
  const client = new PGClient({ host: '127.0.0.1', port: 1 });
  assert.equal(client.conn.constructor.name, 'Client');
  assert.equal(client.wal.constructor.name, 'PGWal');
  await client.conn.end();
});

test('the full PostgreSQL dependency closure is isolated and lockfiles agree', () => {
  for (const name of dependencies) {
    assert.equal(existsSync(join(root, 'vendor/node_modules', name)), false, `${name} remains in general vendor dependencies`);
    assert.equal(existsSync(join(postgresNodeModules, name)), true, `${name} is missing from the PostgreSQL runtime`);
  }
  const linkedQl = JSON.parse(readFileSync(join(root, 'vendor/node_modules/@linked-db/linked-ql/package.json'), 'utf8'));
  const vendorLock = JSON.parse(readFileSync(join(root, 'vendor/package-lock.json'), 'utf8'));
  const linkedQlLock = vendorLock.packages['node_modules/@linked-db/linked-ql'];
  for (const name of ['pg','pg-cursor','pg-logical-replication']) {
    assert.equal(linkedQl.dependencies?.[name], undefined);
    assert.equal(linkedQlLock.dependencies?.[name], undefined);
  }
  for (const name of dependencies) {
    assert.equal(vendorLock.packages[`node_modules/${name}`], undefined);
    assert.equal(vendorLock.dependencies?.[name], undefined);
  }
  const manifest = JSON.parse(readFileSync(join(postgresRoot, 'package.json'), 'utf8'));
  const lock = JSON.parse(readFileSync(join(postgresRoot, 'package-lock.json'), 'utf8'));
  for (const name of ['eventemitter2','pg','pg-cursor','pg-logical-replication']) {
    assert.equal(manifest.dependencies?.[name] ?? manifest.optionalDependencies?.[name], lock.packages[`node_modules/${name}`].version);
  }
});

test('pgoutput compatibility parser decodes transaction boundaries', async () => {
  const { PgoutputPlugin } = await import('../src/web/database/postgress/compat/index.js');
  const frame = Buffer.alloc(21); let offset = 0;
  frame[offset++] = 0x42; frame.writeUInt32BE(1, offset); offset += 4; frame.writeUInt32BE(16, offset); offset += 4;
  frame.writeBigUInt64BE(123n, offset); offset += 8; frame.writeUInt32BE(42, offset);
  const message = new PgoutputPlugin({ protoVersion: 2, publicationNames: ['test'] }).parse(frame);
  assert.equal(message.tag, 'begin'); assert.equal(message.commitLsn, '00000001/00000010'); assert.equal(message.xid, 42);
});

test('pgoutput compatibility acknowledgements preserve PostgreSQL exclusive LSNs', async () => {
  const { LogicalReplicationService } = await import('../src/web/database/postgress/compat/index.js');
  const service = new LogicalReplicationService({}); let sent;
  service._stop = false; service._connection = { sendCopyFromChunk(buffer) { sent = Buffer.from(buffer); } };
  assert.equal(await service.acknowledge('0/00000010'), true);
  assert.deepEqual([sent.readUInt32BE(1),sent.readUInt32BE(5),sent.readUInt32BE(9),sent.readUInt32BE(13),sent.readUInt32BE(17),sent.readUInt32BE(21)],[0,16,0,16,0,16]);
  await service.stop();
});