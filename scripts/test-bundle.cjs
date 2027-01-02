'use strict';
var fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');var root=path.resolve(__dirname,'..');
function measure(target){var dir=path.join(root,'dist',target),files=[];function walk(d){fs.readdirSync(d,{withFileTypes:true}).forEach(function(e){var p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(?:cjs|mjs|js|json)$/.test(p))files.push(p);});}walk(dir);files.sort();var chunks=files.map(function(p){return Buffer.concat([Buffer.from(path.relative(dir,p)+'\n'),fs.readFileSync(p)]);}),content=Buffer.concat(chunks);return {target:target,moduleCount:files.length,rawGraphBytes:content.length,gzipBytes:zlib.gzipSync(content,{level:9,mtime:0}).length,brotliBytes:zlib.brotliCompressSync(content,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:11}}).length,minifiedBytes:null,sha256:crypto.createHash('sha256').update(content).digest('hex')};}
var report={graphs:[measure('esm'),measure('browser')],note:'No minifier or bundler dependency is included; minified single-file bundle size is not measured.'};fs.mkdirSync(path.join(root,'reports'),{recursive:true});fs.writeFileSync(path.join(root,'reports/bundle.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));


var internalizedRealDOM=path.join(root,'dist','browser','src','web','vendor','@webqit','realdom','src','index.js');
var internalizedObserver=path.join(root,'dist','browser','src','web','vendor','@webqit','observer','src','index.js');
var stagingNodeModules=path.join(root,'dist','browser','vendor','node_modules');
if(!fs.existsSync(internalizedRealDOM)||!fs.existsSync(internalizedObserver))throw new Error('Browser build missing source-internalized RealDOM dependency closure');
if(fs.existsSync(stagingNodeModules))throw new Error('Browser build must not depend on the disposable vendor/node_modules cache');

(async function(){var mod=await import(require('url').pathToFileURL(path.join(root,'dist/browser/index.mjs')).href);if(!mod.web||typeof mod.web.installAll!=='function')throw new Error('Browser build missing integrated Web API');var api=await import(require('url').pathToFileURL(path.join(root,'dist/browser/src/web/index.mjs')).href);if(typeof api.installAll!=='function')throw new Error('Browser build missing Web subpath');var realdom=await api.loadRealDOM();if(typeof realdom.default!=='function')throw new Error('Browser build missing vendored RealDOM runtime');console.log('Browser bundle integration smoke passed');})().catch(function(e){console.error(e);process.exitCode=1;});
