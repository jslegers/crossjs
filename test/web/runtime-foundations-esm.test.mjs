import test from 'node:test';
import assert from 'node:assert/strict';
import {VirtualFS,createCrypto,compress,decompress,PackageInstaller} from '../../runtime.mjs';
test('runtime ESM exports work independently',async()=>{const fs=new VirtualFS();fs.mkdirSync('/project',{recursive:true});fs.writeFileSync('/project/a','esm');assert.equal(fs.readFileSync('/project/a','utf8'),'esm');assert.equal(VirtualFS.fromSnapshot(fs.snapshot()).readFileSync('/project/a','utf8'),'esm');assert.equal(typeof createCrypto,'function');assert.equal(typeof PackageInstaller,'function');if(typeof CompressionStream==='function'&&typeof DecompressionStream==='function'){const data=new TextEncoder().encode('esm runtime');const result=await decompress(await compress(data,'gzip'),'gzip');assert.equal(new TextDecoder().decode(result),'esm runtime');}});
test('ESM VirtualFS exposes Promise aliases and Node-style descriptor helpers',async()=>{const fs=new VirtualFS();fs.mkdirSync('/esm',{recursive:true});fs.writeFileSync('/esm/a','abc');fs.appendFileSync('/esm/a','d');assert.equal(await fs.promises.readFile('/esm/a','utf8'),'abcd');const fd=fs.openSync('/esm/a','r'),buf=new Uint8Array(2);assert.equal(fs.readSync(fd,buf,0,2,1),2);assert.equal(new TextDecoder().decode(buf),'bc');fs.closeSync(fd);fs.renameSync('/esm','/moved');assert.equal(fs.readFileSync('/moved/a','utf8'),'abcd');});
import { satisfiesVersion, parseTar } from '../../src/util/runtime/package-installer.mjs';
test('RC13 ESM npm semver parity',()=>{assert.equal(satisfiesVersion('1.9.0','^1.2.0'),true);assert.equal(satisfiesVersion('2.0.0','^1.2.0'),false);});

test('RC14 ESM VirtualFS descriptor modes, directory iteration and metadata snapshots', async () => {
  const fs = new VirtualFS();
  fs.mkdirSync('/d'); fs.writeFileSync('/d/a', 'abc'); fs.symlinkSync('a', '/d/link');
  const fd = fs.openSync('/d/a', 'r+');
  fs.fchownSync(fd, 7, 8); fs.fchmodSync(fd, 0o600); fs.futimesSync(fd, 10, 20);
  assert.equal(fs.statSync('/d/a').uid, 7);
  assert.equal(fs.statSync('/d/a').mtimeMs, 20000);
  const dir = fs.opendirSync('/d');
  const entries = [];
  for await (const entry of dir) entries.push(entry.name);
  assert.deepEqual(entries, ['a', 'link']);
  const restored = VirtualFS.fromSnapshot(fs.snapshot());
  assert.equal(restored.statSync('/d/a').gid, 8);
  assert.equal(restored.statSync('/d/a').atimeMs, 10000);
});

test('ESM npm tar parser enforces header checksums',()=>{const header=Buffer.alloc(512);header.write('package/esm.txt',0);header.write('1'.padStart(11,'0')+'\0',124);header[156]=48;header.fill(0x20,148,156);let sum=0;for(const byte of header)sum+=byte;header.write(sum.toString(8).padStart(6,'0')+'\0 ',148,8,'ascii');const archive=Buffer.concat([header,Buffer.from('e'),Buffer.alloc(511),Buffer.alloc(1024)]);assert.equal(parseTar(archive)[0].path,'esm.txt');const corrupt=Buffer.from(archive);corrupt[0]^=1;assert.throws(()=>parseTar(corrupt),/header checksum/);});

test('ESM PackageInstaller validates positive safe-integer resource limits',()=>{const fs=new VirtualFS();for(const key of ['maxTarballBytes','maxUnpackedBytes','maxTotalUnpackedBytes','maxPackages'])for(const value of [0,-1,1.5,NaN,'10'])assert.throws(()=>new PackageInstaller(fs,{[key]:value}),new RegExp(key));assert.equal(new PackageInstaller(fs,{maxUnpackedBytes:1}).maxUnpackedBytes,1);assert.equal(new PackageInstaller(fs,{maxTotalUnpackedBytes:2}).maxTotalUnpackedBytes,2);});
