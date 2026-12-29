'use strict';
var fs=require('fs'),path=require('path'),cp=require('child_process'),root=path.resolve(__dirname,'..'),files=[];
function walk(d){fs.readdirSync(d,{withFileTypes:true}).forEach(function(e){var p=path.join(d,e.name);if(e.isDirectory()&&!['node_modules','dist','.git'].includes(e.name))walk(p);else if(/\.(?:cjs|mjs|js)$/.test(e.name))files.push(p);});}
['modules','src','scripts','test'].forEach(function(d){walk(path.join(root,d));});files.push(path.join(root,'index.mjs'),path.join(root,'browser.mjs'));
var bad=[];files.forEach(function(f){var r=cp.spawnSync(process.execPath,['--check',f],{encoding:'utf8'});if(r.status!==0)bad.push(path.relative(root,f)+': '+r.stderr);});if(bad.length){console.error(bad.join('\n'));process.exit(1);}console.log('Syntax checks passed for '+files.length+' JavaScript files.');
