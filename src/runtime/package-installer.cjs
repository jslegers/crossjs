/**
 * Install npm registry tarballs into a VirtualFS.
 *
 * Supports registry metadata lookup, HTTPS tarball downloads, streaming size
 * limits, SRI digest verification, gzip/tar extraction, recursive regular and
 * optional dependency installation, a bounded semver subset, peer validation,
 * and lockfile metadata. It is not npm/Arborist parity. Lifecycle hooks are
 * disabled by default and may only be delegated to an explicitly trusted runner.
 * Downloaded package code is never evaluated by this installer.
 * @class PackageInstaller
 * @publicApi
 * @param {VirtualFS} vfs Destination filesystem.
 * @param {Object} [options] Installer options.
 * @param {Function} [options.fetch] Fetch-compatible transport.
 * @param {string} [options.registry='https://registry.npmjs.org'] Registry base URL.
 * @param {number} [options.maxTarballBytes=33554432] Positive safe-integer compressed archive byte limit.
 * @param {number} [options.maxUnpackedBytes=134217728] Positive safe-integer per-package decompressed archive byte limit.
 * @param {number} [options.maxTotalUnpackedBytes=536870912] Positive safe-integer aggregate decompressed archive byte limit for this installer instance.
 * @param {number} [options.maxPackages=250] Positive safe-integer dependency graph package limit.
 * @param {boolean} [options.allowLifecycleScripts=false] Explicit lifecycle delegation opt-in.
 * @param {Function} [options.lifecycleRunner] Application-owned isolated hook runner.
 * @example
 * const installer = new PackageInstaller(fs, { maxPackages: 100 });
 * const result = await installer.install('some-package', '^1.2.0');
 */
/**
 * Parse a tar archive's regular-file entries while rejecting unsafe paths.
 * Supports PAX path/size records and GNU long-name records; archive links remain unsupported.
 * @function parseTar
 * @publicApi
 * @param {Uint8Array} bytes Uncompressed tar bytes.
 * @returns {Array<{path:string,bytes:Uint8Array}>} Extractable regular files.
 */
/**
 * Parse supported Subresource Integrity tokens, strongest supported algorithm first.
 * @function parseSRI
 * @publicApi
 * @param {string} sri Integrity metadata string.
 * @returns {Array<{algorithm:string,digest:string}>} Recognized digests.
 */
/**
 * Verify a downloaded byte sequence against npm dist.integrity metadata.
 * @function verifyIntegrity
 * @publicApi
 * @param {Uint8Array} bytes Compressed tarball bytes.
 * @param {string} sri Registry integrity metadata.
 * @returns {Promise<string>} Algorithm used for verification.
 */
/**
 * Parse a strict three-component semantic version.
 * @function parseVersion
 * @publicApi
 * @param {string} version Version text.
 * @returns {?Object} Parsed version components or null.
 */
/**
 * Compare two strict semantic versions.
 * @function compareVersion
 * @publicApi
 * @param {string} a First version.
 * @param {string} b Second version.
 * @returns {number} Negative, zero, positive, or NaN for invalid input.
 */
/**
 * Test a version against the supported semver subset.
 * Supports comparators, caret, tilde, wildcard, OR, and simple hyphen ranges.
 * @function satisfiesVersion
 * @publicApi
 * @param {string} version Candidate version.
 * @param {string} range Range expression.
 * @returns {boolean} Whether the candidate satisfies the supported range.
 */

'use strict';
const utf8=new TextDecoder();
function decodeTarString(bytes,start,length){let end=start;while(end<start+length&&bytes[end])end++;return utf8.decode(bytes.subarray(start,end));}
function octal(bytes,start,length){const s=decodeTarString(bytes,start,length).trim().replace(/\0.*$/,'');if(!s)return 0;if(!/^[0-7]+$/.test(s))throw new Error('Invalid tar numeric field');const value=parseInt(s,8);if(!Number.isSafeInteger(value))throw new Error('Invalid tar numeric field');return value;}
function positiveLimit(value,fallback,name){if(value===undefined||value===null)return fallback;if(!Number.isSafeInteger(value)||value<=0)throw new RangeError(name+' must be a positive safe integer');return value;}
function safePath(name){const clean=name.replace(/^package\//,'').replace(/\\/g,'/');if(!clean||clean.startsWith('/')||/^[a-z]:/i.test(clean)||clean.split('/').some(x=>!x||x==='..'||x==='.') )throw new Error('Unsafe path in npm tarball: '+name);return clean;}
function parsePaxRecords(data){const records={};let offset=0;while(offset<data.length){let space=offset;while(space<data.length&&data[space]!==32)space++;if(space===data.length)throw new Error('Invalid PAX record length');const digits=String.fromCharCode(...data.subarray(offset,space));if(!/^[1-9][0-9]*$/.test(digits))throw new Error('Invalid PAX record length');const length=Number(digits),end=offset+length;if(!Number.isSafeInteger(length)||end>data.length||end<=space+1||data[end-1]!==10)throw new Error('Invalid PAX record length');const record=new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(space+1,end-1)),equals=record.indexOf('=');if(equals<=0)throw new Error('Invalid PAX key/value record');records[record.slice(0,equals)]=record.slice(equals+1);offset=end;}return records;}
function paxSize(value){if(!/^(0|[1-9][0-9]*)$/.test(value))throw new Error('Invalid PAX size');const size=Number(value);if(!Number.isSafeInteger(size))throw new Error('Invalid PAX size');return size;}
async function gunzip(bytes,limit=134217728){if(typeof DecompressionStream!=='function')throw new Error('DecompressionStream(gzip) is required to unpack npm tarballs');const ds=new DecompressionStream('gzip'),w=ds.writable.getWriter(),r=ds.readable.getReader(),chunks=[];let total=0;let limitError=null;const reading=(async()=>{for(;;){const x=await r.read();if(x.done)break;total+=x.value.byteLength;if(total>limit){limitError=new RangeError('npm package exceeds configured unpacked size limit');await r.cancel(limitError);throw limitError;}chunks.push(x.value);}})();const writing=(async()=>{await w.write(bytes);await w.close();})();try{await Promise.all([writing,reading]);}catch(error){try{await r.cancel(error);}catch(_){}throw limitError||error;}const out=new Uint8Array(total);let o=0;for(const c of chunks){out.set(c,o);o+=c.length;}return out;}
function parseTar(bytes){if(!(bytes instanceof Uint8Array))throw new TypeError('Tar archive must be a Uint8Array');const files=[],seen=new Set();let offset=0,globalPax={},localPax=null,longName=null;while(offset+512<=bytes.length){const h=bytes.subarray(offset,offset+512);if(h.every(x=>x===0))break;let checksum=0;for(let i=0;i<512;i++)checksum+=i>=148&&i<156?32:h[i];if(octal(h,148,8)!==checksum)throw new Error('Invalid tar header checksum');const name=decodeTarString(h,0,100),prefix=decodeTarString(h,345,155),type=h[156],headerSize=octal(h,124,12),dataStart=offset+512,headerNext=dataStart+Math.ceil(headerSize/512)*512;if(!Number.isSafeInteger(headerNext)||headerNext>bytes.length)throw new Error('Truncated npm tarball');if(type===120||type===103||type===76){const data=bytes.subarray(dataStart,dataStart+headerSize);if(type===120)localPax=Object.assign(localPax||{},parsePaxRecords(data));else if(type===103)globalPax=Object.assign(globalPax,parsePaxRecords(data));else{longName=new TextDecoder('utf-8',{fatal:true}).decode(data).replace(/\0.*$/,'').replace(/\n$/,'');if(!longName)throw new Error('Invalid GNU long path');}offset=headerNext;continue;}const pax=Object.assign({},globalPax,localPax||{});localPax=null;const full=pax.path!==undefined?pax.path:longName!==null?longName:prefix?prefix.replace(/\/+$/,'')+'/'+name:name;longName=null;const size=pax.size!==undefined?paxSize(pax.size):headerSize,dataEnd=dataStart+size,nextOffset=dataStart+Math.ceil(size/512)*512;if(!Number.isSafeInteger(nextOffset)||nextOffset>bytes.length||dataEnd>bytes.length)throw new Error('Truncated npm tarball');if(type===0||type===48){const filePath=safePath(full);if(seen.has(filePath))throw new Error('Duplicate file in npm tarball: '+filePath);seen.add(filePath);files.push({path:filePath,bytes:bytes.slice(dataStart,dataEnd)});}else if(type===53){const dirName=full.replace(/\/+$/,'');if(dirName&&dirName!=='package')safePath(dirName);}else throw new Error('Unsupported tar entry type: '+String.fromCharCode(type||48));offset=nextOffset;}if(localPax||longName!==null)throw new Error('Dangling tar extension header');return files;}
async function readLimited(response,limit){const declared=Number(response.headers&&response.headers.get&&response.headers.get('content-length'));if(declared>limit)throw new RangeError('npm tarball exceeds configured size limit');if(response.body&&response.body.getReader){const reader=response.body.getReader(),chunks=[];let total=0;for(;;){const x=await reader.read();if(x.done)break;total+=x.value.byteLength;if(total>limit){await reader.cancel();throw new RangeError('npm tarball exceeds configured size limit');}chunks.push(x.value);}const out=new Uint8Array(total);let o=0;for(const c of chunks){out.set(c,o);o+=c.length;}return out;}const b=new Uint8Array(await response.arrayBuffer());if(b.length>limit)throw new RangeError('npm tarball exceeds configured size limit');return b;}
function parseSRI(s){if(!s)return [];return String(s).trim().split(/\s+/).map(x=>{const m=/^(sha512|sha384|sha256|sha1)-([A-Za-z0-9+/=]+)(?:\?.*)?$/.exec(x);return m?{algorithm:m[1],digest:m[2]}:null;}).filter(Boolean).sort((a,b)=>['sha512','sha384','sha256','sha1'].indexOf(a.algorithm)-['sha512','sha384','sha256','sha1'].indexOf(b.algorithm));}
async function verifyIntegrity(bytes,sri){const entries=parseSRI(sri);if(!entries.length)throw new Error('Registry metadata does not contain a supported dist.integrity value');// Node 18 has Web Crypto only on the crypto module.
let webCrypto=globalThis.crypto;if(!webCrypto&&typeof process!=='undefined'&&process.versions&&process.versions.node)webCrypto=require('node:crypto').webcrypto;if(!webCrypto||!webCrypto.subtle)throw new Error('Web Crypto is required for npm integrity verification');const chosen=entries[0],digest=new Uint8Array(await webCrypto.subtle.digest(chosen.algorithm.toUpperCase().replace('SHA','SHA-'),bytes));const actual=btoa(String.fromCharCode(...digest));if(actual!==chosen.digest)throw new Error('npm tarball integrity verification failed ('+chosen.algorithm+')');return chosen.algorithm;}
function PackageInstaller(vfs,options){options=options||{};if(!vfs||typeof vfs.writeFileSync!=='function')throw new TypeError('VirtualFS instance required');this.vfs=vfs;this.fetch=options.fetch||globalThis.fetch;this.registry=(options.registry||'https://registry.npmjs.org').replace(/\/$/,'');this.maxTarballBytes=positiveLimit(options.maxTarballBytes,32*1024*1024,'maxTarballBytes');this.maxUnpackedBytes=positiveLimit(options.maxUnpackedBytes,128*1024*1024,'maxUnpackedBytes');this.maxTotalUnpackedBytes=positiveLimit(options.maxTotalUnpackedBytes,512*1024*1024,'maxTotalUnpackedBytes');this.totalUnpackedBytes=0;this.maxPackages=positiveLimit(options.maxPackages,250,'maxPackages');this.lifecycleRunner=options.lifecycleRunner||null;this.allowLifecycleScripts=options.allowLifecycleScripts===true;if(this.allowLifecycleScripts&&typeof this.lifecycleRunner!=='function')throw new TypeError('allowLifecycleScripts requires an application-supplied trusted lifecycleRunner');this.installed=new Map();this.rootVersions=new Map();}
PackageInstaller.prototype._metadata=async function(name){const encoded=name.replace(/^@/,'%40').replace('/','%2f'),res=await this.fetch(this.registry+'/'+encoded);if(!res.ok)throw new Error('npm registry metadata request failed for '+name+': '+res.status);return res.json();};
PackageInstaller.prototype._select=function(name,range,meta){let version=range||meta['dist-tags']&&meta['dist-tags'].latest;if(meta.versions&&meta.versions[version])return meta.versions[version];if(!range||range==='latest')version=meta['dist-tags']&&meta['dist-tags'].latest;else{const clean=String(range).replace(/^[~^>=<v ]+/,'');const candidates=Object.keys(meta.versions||{}).filter(v=>{const a=v.split('.').map(Number),b=clean.split('.').map(Number);if(a.some(Number.isNaN)||b.some(Number.isNaN))return false;if(range.startsWith('^'))return a[0]===b[0]&& (a[1]>b[1]||a[1]===b[1]&&a[2]>=b[2]);if(range.startsWith('~'))return a[0]===b[0]&&a[1]===b[1]&&a[2]>=b[2];if(/^[0-9]+\.[0-9]+\.[0-9]+$/.test(range))return v===range;return true;}).sort((x,y)=>{const a=x.split('.').map(Number),b=y.split('.').map(Number);for(let i=0;i<3;i++)if(a[i]!==b[i])return (b[i]||0)-(a[i]||0);return 0;});version=candidates[0];}const pkg=meta.versions&&meta.versions[version];if(!pkg)throw new Error('No matching version for '+name+'@'+range);return pkg;};
PackageInstaller.prototype._installOne=async function(name,range,stack,parentRoot){const key=name+'@'+range;if(this.installed.has(key))return this.installed.get(key);if(stack.has(name))return {name,version:range,cycle:true};if(this.installed.size>=this.maxPackages)throw new RangeError('npm dependency tree exceeds maxPackages');const meta=await this._metadata(name),pkg=this._select(name,range,meta),version=pkg.version,rootBase='/node_modules/'+name,root=this.rootVersions.has(name)&&this.rootVersions.get(name)!==version?(parentRoot||'/node_modules')+'/node_modules/'+name:rootBase;if(!pkg.dist||!pkg.dist.tarball)throw new Error('Package tarball metadata missing for '+key);const tarballURL=new URL(pkg.dist.tarball);if(tarballURL.protocol!=='https:')throw new Error('npm tarballs must be served over HTTPS');const response=await this.fetch(tarballURL.href);if(!response.ok)throw new Error('npm tarball request failed: '+response.status);const compressed=await readLimited(response,this.maxTarballBytes),integrity=await verifyIntegrity(compressed,pkg.dist.integrity),integrityMetadata=pkg.dist.integrity;const remaining=this.maxTotalUnpackedBytes-this.totalUnpackedBytes;if(remaining<=0)throw new RangeError('npm dependency tree exceeds configured total unpacked size limit');const archive=await gunzip(compressed,Math.min(this.maxUnpackedBytes,remaining));this.totalUnpackedBytes+=archive.byteLength;const files=parseTar(archive);this.vfs.mkdirSync(root,{recursive:true});const createdDirs=new Set([root]);for(const file of files){const target=root+'/'+file.path,parts=target.split('/');let dir='';for(let i=1;i<parts.length;i++){dir+='/'+parts[i];if(i<parts.length-1&&!createdDirs.has(dir)){if(!this.vfs.existsSync(dir))this.vfs.mkdirSync(dir);createdDirs.add(dir);}}this.vfs.writeFileSync(target,file.bytes);}const result={name,version,path:root,files:files.length,integrity,integrityMetadata,resolved:tarballURL.href,dependencies:pkg.dependencies||{},optionalDependencies:pkg.optionalDependencies||{},bin:pkg.bin||{}};this.installed.set(key,result);if(root===rootBase)this.rootVersions.set(name,version);const next=new Set(stack);next.add(name);const resolved={};for(const dep of Object.keys(result.dependencies)){const depRange=result.dependencies[dep];try{resolved[dep]=await this._installOne(dep,depRange,next,result.path);}catch(e){throw new Error('Failed to install dependency '+dep+'@'+depRange+' required by '+key+': '+e.message);}}for(const dep of Object.keys(result.optionalDependencies)){try{resolved[dep]=await this._installOne(dep,result.optionalDependencies[dep],next,result.path);}catch(e){result.optionalInstallErrors=result.optionalInstallErrors||{};result.optionalInstallErrors[dep]=e.message;}}result.resolvedDependencies=resolved;return result;};
PackageInstaller.prototype.install=async function(name,version,options){if(typeof this.fetch!=='function')throw new Error('Fetch is unavailable');if(typeof name!=='string'||!/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name))throw new TypeError('Invalid npm package name');const result=await this._installOne(name,version||'latest',new Set());if(this.allowLifecycleScripts&&this.lifecycleRunner){const pkg=JSON.parse(this.vfs.readFileSync(result.path+'/package.json','utf8')),scripts=pkg.scripts||{};for(const hook of ['preinstall','install','postinstall'])if(scripts[hook])await this.lifecycleRunner({packageName:name,version:result.version,hook,script:scripts[hook],vfs:this.vfs,options:options||{}});result.lifecycleScripts='executed-by-explicit-trusted-runner';}else result.lifecycleScripts='skipped';return result;};
PackageInstaller.prototype.resolveBin=function(name,manifest){const pkg=manifest||JSON.parse(this.vfs.readFileSync('/node_modules/'+name+'/package.json','utf8')),bin=pkg.bin;if(typeof bin==='string')return '/node_modules/'+name+'/'+bin.replace(/^\.\//,'');if(bin&&typeof bin==='object'){const key=Object.keys(bin)[0];return key?'/node_modules/'+name+'/'+bin[key].replace(/^\.\//,''):null;}return null;};
PackageInstaller.prototype.runBin=async function(name,runner,args,options){if(typeof runner!=='function')throw new TypeError('A trusted CLI runner callback is required; CrossJS does not eval package code');return runner({packageName:name,entry:this.resolveBin(name),args:args||[],options:options||{},vfs:this.vfs});};
module.exports={PackageInstaller,parseTar,parseSRI,verifyIntegrity};

// RC13: a deterministic semver subset, peer validation, reproducible lock metadata,
// and an explicit isolated-sandbox CLI path. Unsupported ranges fail closed.
function parseVersion(v){
  const m=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(String(v));
  if(!m)return null;
  const core=m.slice(1,4).map(Number);
  if(core.some(n=>!Number.isSafeInteger(n)))return null;
  const pre=m[4]||"";
  if(pre&&pre.split(".").some(id=>/^0\d+$/.test(id)))return null;
  return {a:core[0],b:core[1],c:core[2],pre};
}
function compareVersion(a,b){
  const x=parseVersion(a),y=parseVersion(b);
  if(!x||!y)return NaN;
  for(const k of ["a","b","c"])if(x[k]!==y[k])return x[k]-y[k];
  if(!x.pre&&!y.pre)return 0;
  if(!x.pre)return 1;
  if(!y.pre)return -1;
  const left=x.pre.split("."),right=y.pre.split(".");
  for(let i=0;i<Math.min(left.length,right.length);i++){
    const l=left[i],r=right[i],ln=/^\d+$/.test(l),rn=/^\d+$/.test(r);
    if(ln&&rn){if(l.length!==r.length)return l.length-r.length;if(l!==r)return l<r?-1:1;}
    else if(ln!==rn)return ln?-1:1;
    else if(l!==r)return l<r?-1:1;
  }
  return left.length-right.length;
}
function satisfiesVersion(v,range){
  const candidate=parseVersion(v);
  if(!candidate)return false;
  range=String(range||"*").trim();
  return range.split(/\s*\|\|\s*/).some(group=>{
    group=group.trim();
    const hy=/^([^ ]+)\s+-\s+([^ ]+)$/.exec(group);
    const tokens=hy?[]:group.replace(/,/g," ").split(/\s+/).filter(Boolean);
    const prereleaseBases=hy?hy.slice(1):tokens.map(t=>t.replace(/^(?:\^|~|>=|<=|>|<|=)/,""));
    if(candidate.pre&&!prereleaseBases.some(raw=>{
      const base=parseVersion(raw.replace(/^v/,""));
      return base&&base.pre&&base.a===candidate.a&&base.b===candidate.b&&base.c===candidate.c;
    }))return false;
    if(hy)return compareVersion(v,hy[1])>=0&&compareVersion(v,hy[2])<=0;
    return tokens.every(t=>{
      const m=/^(\^|~|>=|<=|>|<|=)?(.+)$/.exec(t),op=m[1]||"",raw=m[2];
      if(/[xX*]/.test(raw)){
        if(op)return false;
        const p=raw.split(".");
        for(let i=0;i<3;i++){
          if(!p[i]||/[xX*]/.test(p[i]))return true;
          if(candidate[["a","b","c"][i]]!==Number(p[i]))return false;
        }
        return true;
      }
      const normalized=raw.replace(/^v/,""),base=parseVersion(normalized);
      if(!base)return false;
      const c=compareVersion(v,normalized);
      if(op==="^")return c>=0&&(base.a?candidate.a===base.a:base.b?candidate.a===0&&candidate.b===base.b:candidate.a===0&&candidate.b===0&&candidate.c===base.c);
      if(op==="~")return c>=0&&candidate.a===base.a&&candidate.b===base.b;
      if(op===">=")return c>=0;
      if(op==="<=")return c<=0;
      if(op===">")return c>0;
      if(op==="<")return c<0;
      return c===0;
    });
  });
}
const _installOneRC13=PackageInstaller.prototype._installOne;
PackageInstaller.prototype._installOne=async function(name,range,stack,parentRoot){const result=await _installOneRC13.call(this,name,range,stack,parentRoot);if(result&&result.path&&!result.cycle){const manifestPath=result.path+'/package.json';let manifest={};try{manifest=JSON.parse(this.vfs.readFileSync(manifestPath,'utf8'));}catch(_){}const peers=manifest.peerDependencies||{},optional=manifest.peerDependenciesMeta||{};result.peerDependencies=peers;result.peerDependencyErrors=[];for(const dep of Object.keys(peers)){const installed=this.rootVersions.get(dep);if(installed&&!satisfiesVersion(installed,peers[dep]))result.peerDependencyErrors.push(dep+'@'+peers[dep]+' conflicts with '+installed);else if(!installed&&!optional[dep]?.optional)result.peerDependencyErrors.push(dep+'@'+peers[dep]+' is required but not installed');}if(result.peerDependencyErrors.length)throw new Error('Peer dependency validation failed for '+name+': '+result.peerDependencyErrors.join('; '));}return result;};
const _installRC13=PackageInstaller.prototype.install;
PackageInstaller.prototype.install=async function(name,version,options){const result=await _installRC13.call(this,name,version,options);const packages={};for(const item of this.installed.values())if(item&&item.path)packages[item.path.replace(/^\//,'')]={version:item.version,integrity:item.integrityMetadata||null,resolved:item.resolved||null};const lock={name,lockfileVersion:3,requires:true,packages};this.vfs.writeFileSync('/package-lock.json',JSON.stringify(lock,null,2));result.lockfile='/package-lock.json';return result;};
PackageInstaller.prototype.runBinInSandbox=async function(name,sandbox,args,options){if(!sandbox||typeof sandbox.execute!=='function')throw new TypeError('A CrossJS sandbox instance is required');const entry=this.resolveBin(name);const source=this.vfs.readFileSync(entry,'utf8');const payload='const run = async (ctx) => {\n'+source+'\n}; export default run;';return sandbox.execute(payload,{args:args||[],options:options||{}});};
module.exports={PackageInstaller,parseTar,parseSRI,verifyIntegrity,parseVersion,compareVersion,satisfiesVersion};
