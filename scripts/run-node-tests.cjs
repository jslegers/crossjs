'use strict';
// Node-version-specific result files prevent matrix jobs from overwriting one another.
var cp=require('child_process'),fs=require('fs'),path=require('path');var kind=process.argv[2];
var root=path.resolve(__dirname,'..');
var args=kind==='parity'?['--test','--test-reporter=tap','test/node/rc2-parity.test.mjs']:['--test','--test-reporter=tap','--require','./test/mocha-shim.cjs'].concat(['node','browser','web'].flatMap(function(dir){return fs.readdirSync(path.join(root,'test',dir)).filter(function(f){return f.endsWith('.test.cjs')||f.endsWith('.test.mjs')||f==='exports.test.mjs';}).sort().map(function(f){return 'test/'+dir+'/'+f;});}));
var r=cp.spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',maxBuffer:128*1024*1024});var output=(r.stdout||'')+(r.stderr||'');if(r.error)process.stderr.write('Node test runner spawn error: '+r.error.message+'\\n');
function count(name){var m=output.match(new RegExp('^# '+name+' (\\d+)$','m'));return m?Number(m[1]):null;}
var failureTests=output.split(/\\r?\\n/).filter(function(line){return /^\\s*not ok \\d+ - /.test(line)&&line.indexOf('# TODO')===-1;}).map(function(line){return line.trim();});
var outputLines=output.split(/\\r?\\n/);var failureDetails=[];for(var i=0;i<outputLines.length;i++){if(/^\\s*not ok \\d+ - /.test(outputLines[i])&&outputLines[i].indexOf('# TODO')===-1){var detail=[outputLines[i]];for(var j=i+1;j<outputLines.length;j++){detail.push(outputLines[j]);if(outputLines[j].trim()==='...')break;}failureDetails.push(detail.join('\\n'));}}
var major=process.versions.node.split('.')[0];
var report={suite:kind,status:r.status===0?'passed':'failed',total:count('tests'),passed:count('pass'),failed:count('fail'),skipped:count('skipped'),failureTests:failureTests,failureDetails:failureDetails,node:process.version,nodeMajor:Number(major)};
var dir=path.join(root,'reports');fs.mkdirSync(dir,{recursive:true});
var stem=kind==='parity'?'node-parity':'node-regression';
fs.writeFileSync(path.join(dir,stem+'-node'+major+'.json'),JSON.stringify(report,null,2)+'\\n');
fs.writeFileSync(path.join(dir,stem+'.json'),JSON.stringify(report,null,2)+'\\n');
if(failureTests.length)process.stderr.write('Failed tests: '+failureTests.join(' | ')+'\\n');
process.stdout.write(output);
if(r.status!==0)process.exit(r.status||1);
