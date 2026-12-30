'use strict';
// Dependency-free deterministic ESM module-graph build for Node and browsers.
var fs=require('fs'),path=require('path'),crypto=require('crypto');
var root=path.join(__dirname,'..'),dist=path.join(root,'dist');
function rm(p){if(fs.existsSync(p))fs.rmSync(p,{recursive:true,force:true});}
function isModuleFile(name){return /\.(?:cjs|mjs|js|json)$/.test(name);}
function copyTree(src,dst){fs.mkdirSync(dst,{recursive:true});fs.readdirSync(src,{withFileTypes:true}).forEach(function(e){var a=path.join(src,e.name),b=path.join(dst,e.name);if(e.isDirectory())copyTree(a,b);else if(isModuleFile(e.name))fs.copyFileSync(a,b);});}
function copyRuntimeTree(src,dst){
  fs.mkdirSync(dst,{recursive:true});
  fs.readdirSync(src,{withFileTypes:true}).forEach(function(e){
    if(e.name==='.github'||e.name==='test'||e.name==='dist'||e.name==='node_modules')return;
    var a=path.join(src,e.name),out=path.join(dst,e.name);
    if(e.isDirectory())copyRuntimeTree(a,out);
    else if(isModuleFile(e.name)||e.name==='LICENSE'||e.name==='README.md')fs.copyFileSync(a,out);
  });
}
function copyURLPatternRuntime(out){
  var src=path.join(root,'vendor','node_modules','urlpattern-polyfill');
  var dst=path.join(out,'vendor','node_modules','urlpattern-polyfill');
  fs.mkdirSync(dst,{recursive:true});
  ['package.json','index.js','index.cjs','LICENSE','README.md'].forEach(function(name){
    var from=path.join(src,name);
    if(fs.existsSync(from))fs.copyFileSync(from,path.join(dst,name));
  });
  copyTree(path.join(src,'dist'),path.join(dst,'dist'));
}
function copyRealDOMDependencies(out){
  ['realdom','observer','util'].forEach(function(name){
    var src=path.join(root,'vendor','node_modules','@webqit',name);
    var dst=path.join(out,'vendor','node_modules','@webqit',name);
    copyRuntimeTree(src,dst);
  });
}
function graph(dir){var files=[];function walk(d){fs.readdirSync(d,{withFileTypes:true}).forEach(function(e){var p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(isModuleFile(p))files.push(p);});}walk(dir);files.sort();var chunks=files.map(function(p){return Buffer.concat([Buffer.from(path.relative(dir,p)+'\n'),fs.readFileSync(p)]);});var bytes=Buffer.concat(chunks);return {moduleCount:files.length,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}
rm(dist);['esm','browser'].forEach(function(target){var out=path.join(dist,target);fs.mkdirSync(out,{recursive:true});fs.copyFileSync(path.join(root,'index.mjs'),path.join(out,'index.mjs'));copyTree(path.join(root,'src'),path.join(out,'src'));copyRealDOMDependencies(out);copyURLPatternRuntime(out);if(target==='browser')fs.copyFileSync(path.join(root,'browser.mjs'),path.join(out,'browser.mjs'));fs.copyFileSync(path.join(root,'compatibility.json'),path.join(out,'compatibility.json'));});
var artifacts=[{file:'dist/esm/index.mjs',bytes:fs.statSync(path.join(dist,'esm/index.mjs')).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(dist,'esm/index.mjs'))).digest('hex'),graph:graph(path.join(dist,'esm'))},{file:'dist/browser/browser.mjs',bytes:fs.statSync(path.join(dist,'browser/browser.mjs')).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(dist,'browser/browser.mjs'))).digest('hex'),graph:graph(path.join(dist,'browser'))}];
fs.writeFileSync(path.join(dist,'build-manifest.json'),JSON.stringify({node:process.version,mode:'dependency-free ESM module graph',artifacts:artifacts},null,2)+'\n');
console.log('Built separate Node ESM and browser ESM module graphs in dist/.');artifacts.forEach(function(a){console.log(a.file+': '+a.bytes+' entry bytes; '+a.graph.bytes+' graph bytes; sha256='+a.graph.sha256);});
