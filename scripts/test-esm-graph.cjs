'use strict';
var fs=require('fs'),path=require('path');var root=path.resolve(__dirname,'..');var files=[];
function walk(dir){if(!fs.existsSync(dir))return;fs.readdirSync(dir,{withFileTypes:true}).forEach(function(e){var p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.mjs'))files.push(p);});}
walk(path.join(root,'src'));
files.push(path.join(root,'index.mjs'));files.push(path.join(root,'lazy.mjs'));
if(fs.existsSync(path.join(root,'browser.mjs')))files.push(path.join(root,'browser.mjs'));
var bad=[];files.forEach(function(file){var s=fs.readFileSync(file,'utf8');if(/(?:from\s*|import\s*\()(['"]).*\.cjs\1/.test(s))bad.push(path.relative(root,file));});
if(bad.length){console.error('CommonJS dependencies found in ESM graph:',bad.join(', '));process.exit(1);}console.log('ESM source scan passed: '+files.length+' .mjs files contain no direct CommonJS imports.');
