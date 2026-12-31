import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

test('the PostgreSQL runtime resolves its drivers from its isolated dependency tree', async () => {
  const { pg, PGCursor } = await import('../src/web/database/postgress/index.js');
  assert.equal(typeof pg.Client, 'function');
  assert.equal(typeof PGCursor, 'function');
  for (const name of dependencies) {
    assert.equal(readFileSync(join(postgresNodeModules, name, 'package.json'), 'utf8').length > 0, true, `${name} must exist in the isolated PostgreSQL runtime`);
  }
});

test('PostgreSQL dependencies stay out of the general vendor staging graph', () => {
  const vendorLock = JSON.parse(readFileSync(join(root, 'vendor/package-lock.json'), 'utf8'));
  for (const name of dependencies) {
    assert.equal(vendorLock.packages[`node_modules/${name}`], undefined, `${name} must not be in the vendor lockfile`);
    assert.equal(vendorLock.dependencies?.[name], undefined, `${name} must not be in the vendor dependency tree`);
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
