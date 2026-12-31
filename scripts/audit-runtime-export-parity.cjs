'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),pkg=require(path.join(root,'package.json'));
function resolveConditionalTarget(value,runtime,format){
 if(typeof value==='string')return value.startsWith('./')?value:null;
 if(Array.isArray(value)){for(const item of value){const target=resolveConditionalTarget(item,runtime,format);if(target)return target;}return null;}
 if(!value||typeof value!=='object')return null;
 if(runtime==='browser')return Object.prototype.hasOwnProperty.call(value,'browser')?resolveConditionalTarget(value.browser,'browser-target',format):null;
 const priorities=runtime==='browser-target'?(format==='require'?['require','default']:['import','default']):(format==='require'?['node','require','default']:['node','import','default']);
 for(const condition of priorities){
  if(Object.prototype.hasOwnProperty.call(value,condition)){const target=resolveConditionalTarget(value[condition],runtime,format);if(target)return target;}
 }
 return null;
}
function replaceWildcard(value,capture){
 if(typeof value==='string')return value.replace(/\*/g,capture);
 if(Array.isArray(value))return value.map(item=>replaceWildcard(item,capture));
 if(value&&typeof value==='object'){const out={};for(const [key,item] of Object.entries(value))out[key]=replaceWildcard(item,capture);return out;}
 return value;
}
function escapeRegex(value){const special=new Set(['.','*','+','?','^','$','(',')','|','[',']','{','}','\\']);return value.split('').map(char=>special.has(char)?'\\'+char:char).join('');}
function expandPattern(pattern){
 const segments=pattern.replace(/^\.\//,'').split('/');
 function visit(base,index){
  if(index===segments.length)return [base];
  const segment=segments[index];
  if(!segment.includes('*')){const next=path.join(base,segment);return fs.existsSync(next)?visit(next,index+1):[];}
  if(!fs.existsSync(base)||!fs.statSync(base).isDirectory())return [];
  const re=new RegExp('^'+segment.split('*').map(escapeRegex).join('.*')+'$');
  return fs.readdirSync(base).sort().filter(name=>re.test(name)).flatMap(name=>visit(path.join(base,name),index+1));
 }
 return visit(root,0).filter(file=>fs.existsSync(file)&&fs.statSync(file).isFile()).map(file=>'./'+path.relative(root,file).split(path.sep).join('/'));
}
function concreteExports(exportsMap){
 const entries=new Map();
 for(const [key,definition] of Object.entries(exportsMap)){
  if(!key.includes('*')){entries.set(key,definition);continue;}
  const patterns=[];
  function collect(value){if(typeof value==='string'&&value.startsWith('./')&&value.includes('*'))patterns.push(value);else if(Array.isArray(value))value.forEach(collect);else if(value&&typeof value==='object')Object.values(value).forEach(collect);}
  collect(definition);
  for(const pattern of patterns)for(const file of expandPattern(pattern)){
   const re=new RegExp('^'+pattern.split('*').map(escapeRegex).join('(.*)')+'$'),match=re.exec(file);
   if(match){const concreteKey=key.replace(/\*/g,match[1]);if(!entries.has(concreteKey))entries.set(concreteKey,replaceWildcard(definition,match[1]));}
  }
 }
 return Array.from(entries.entries()).sort((a,b)=>a[0].localeCompare(b[0]));
}
const worker=[
 "(async()=>{const file=process.argv[1],format=process.argv[2];try{let ns,asyncBridge=false;if(format==='require'){const {createRequire}=require('node:module');ns=createRequire(process.cwd()+'/__crossjs_probe__.cjs')(file);if(ns&&typeof ns.then==='function'){asyncBridge=true;ns=await ns;}}else{ns=await import(require('node:url').pathToFileURL(file).href);}const names=ns==null?[]:Object.keys(Object(ns));const value=(format==='import'||asyncBridge)&&ns!=null?ns.default:undefined;const defaultNames=value!=null&&(typeof value==='object'||typeof value==='function')?Object.keys(value):[];process.stdout.write(JSON.stringify({names,defaultNames,asyncBridge,kind:ns===null?'null':typeof ns}));}catch(e){process.stdout.write(JSON.stringify({error:{name:e&&e.name,code:e&&e.code,message:String(e&&e.message||e).slice(0,500)}}));process.exitCode=2;}})().catch(e=>{process.stdout.write(JSON.stringify({error:{name:e.name,message:String(e.message).slice(0,500)}}));process.exitCode=2;});"
].join('\\n');
function classifyFailure(error){
 const message=[error&&error.code,error&&error.name,error&&error.message].filter(Boolean).join(' ');
 return /MODULE_NOT_FOUND|ERR_MODULE_NOT_FOUND|Cannot find package|window is not defined|document is not defined|navigator is not defined|GPU is not defined|No adapter|not available in this environment|WebGPU.*unavailable/i.test(message)?'environment-dependent':'failed';
}
function isJavaScriptTarget(target){
 return typeof target==='string'&&/\.(?:cjs|mjs|js)$/i.test(target);
}
function probe(file,format,timeoutMs){
 const result=spawnSync(process.execPath,['-e',worker,path.resolve(root,file),format],{cwd:root,encoding:'utf8',timeout:timeoutMs,maxBuffer:1048576});
 if(result.error){const error={name:result.error.name,code:result.error.code,message:result.error.message};return {status:classifyFailure(error),error};}
 let payload;try{payload=JSON.parse(result.stdout||'{}');}catch(_){return {status:'failed',error:{message:(result.stderr||result.stdout||'No JSON returned').slice(0,500)}};}
 if(payload.error)return {status:classifyFailure(payload.error),error:payload.error};
 if(result.status!==0)return {status:'failed',error:{message:(result.stderr||'Probe exited non-zero').slice(0,500)}};
 const names=(format==='import'||payload.asyncBridge)?mergeDefaultObjectNames(payload.names,payload.defaultNames):payload.names;
 const normalizationFormat=payload.asyncBridge?'import':format;
 return {status:'loaded',names:normalizeRuntimeNames(names,payload.kind,normalizationFormat),kind:payload.kind,asyncBridge:!!payload.asyncBridge};
}
function normalizeRuntimeNames(names,kind,format){
 const result=(names||[]).filter(name=>format!=='require'||name!=='__esModule');
 return Array.from(new Set(result)).sort();
}
function mergeDefaultObjectNames(names,defaultNames){
 return Array.from(new Set([...(names||[]),...(defaultNames||[])])).sort();
}
function compareCjsEsmNames(cjsNames,esmNames){
 const cjs=new Set(cjsNames||[]);
 // Treat Node's implicit CommonJS default interop as equivalent only when
 // the ESM entrypoint actually exposes a default export.
 if((esmNames||[]).includes('default'))cjs.add('default');
 return compareNames(Array.from(cjs),esmNames);
}
function compareNames(left,right){
 const a=new Set(left||[]),b=new Set(right||[]);
 return {equal:a.size===b.size&&Array.from(a).every(name=>b.has(name)),onlyLeft:Array.from(a).filter(name=>!b.has(name)).sort(),onlyRight:Array.from(b).filter(name=>!a.has(name)).sort()};
}
function run(){
 const timeoutMs=Number(process.env.CROSSJS_EXPORT_PROBE_TIMEOUT||10000);
 const entries=concreteExports(pkg.exports||{}).map(([name,definition])=>{
  const targets={cjs:resolveConditionalTarget(definition,'node','require'),esm:resolveConditionalTarget(definition,'node','import'),browserCjs:resolveConditionalTarget(definition,'browser','require'),browserEsm:resolveConditionalTarget(definition,'browser','import')};
  const item={export:name,node:{},browserConditionNodeProbe:{}};
  for(const [label,target] of Object.entries(targets)){
   if(!target)continue;
   const dest=label.startsWith('browser')?item.browserConditionNodeProbe:item.node;
   if(!isJavaScriptTarget(target)){dest[label]={status:'non-applicable',target,reason:'non-JavaScript package export target'};continue;}
   if(!fs.existsSync(path.resolve(root,target))){dest[label]={status:'missing-target',target};continue;}
   const format=label.endsWith('Cjs')||label==='cjs'?'require':'import';
   dest[label]=Object.assign({target},probe(target,format,timeoutMs));
  }
  if(item.node.cjs&&item.node.esm&&item.node.cjs.status==='loaded'&&item.node.esm.status==='loaded')item.node.cjsEsmParity=compareCjsEsmNames(item.node.cjs.names,item.node.esm.names);
  if(item.browserConditionNodeProbe.browserCjs&&item.browserConditionNodeProbe.browserEsm&&item.browserConditionNodeProbe.browserCjs.status==='loaded'&&item.browserConditionNodeProbe.browserEsm.status==='loaded')item.browserConditionNodeProbe.cjsEsmParity=compareNames(item.browserConditionNodeProbe.browserCjs.names,item.browserConditionNodeProbe.browserEsm.names);
  return item;
 });
 const count=fn=>entries.filter(fn).length;
 const sum=(field,status)=>entries.reduce((n,e)=>n+Object.values(e[field]).filter(v=>v&&v.status===status).length,0);
 const report={schemaVersion:1,package:pkg.name,packageVersion:pkg.version,probeEnvironment:'Node.js process; browser-conditioned targets are resolved with the browser condition but execute in Node, not a real browser',timeoutMs,exportCount:entries.length,summary:{
  nodeCjsLoaded:count(e=>e.node.cjs&&e.node.cjs.status==='loaded'),nodeEsmLoaded:count(e=>e.node.esm&&e.node.esm.status==='loaded'),
  nodeParityCompared:count(e=>e.node.cjsEsmParity),nodeParityMismatches:count(e=>e.node.cjsEsmParity&&!e.node.cjsEsmParity.equal),
  browserConditionCjsLoaded:count(e=>e.browserConditionNodeProbe.browserCjs&&e.browserConditionNodeProbe.browserCjs.status==='loaded'),
  browserConditionEsmLoaded:count(e=>e.browserConditionNodeProbe.browserEsm&&e.browserConditionNodeProbe.browserEsm.status==='loaded'),
  environmentDependent:sum('node','environment-dependent')+sum('browserConditionNodeProbe','environment-dependent'),
  failed:sum('node','failed')+sum('browserConditionNodeProbe','failed'),asyncCjsBridges:entries.reduce((n,e)=>n+(e.node.cjs&&e.node.cjs.asyncBridge?1:0)+(e.browserConditionNodeProbe.browserCjs&&e.browserConditionNodeProbe.browserCjs.asyncBridge?1:0),0),nonJavaScriptTargets:entries.reduce((n,e)=>n+Object.values(e.node).concat(Object.values(e.browserConditionNodeProbe)).filter(v=>v&&v.status==='non-applicable').length,0)},entries};
 const reports=path.join(root,'reports');fs.mkdirSync(reports,{recursive:true});
 const json=JSON.stringify(report,null,2)+'\n';
 const rows=entries.map(e=>{const n=e.node.cjsEsmParity?(e.node.cjsEsmParity.equal?'match':'MISMATCH'):'not compared';const b=e.browserConditionNodeProbe.cjsEsmParity?(e.browserConditionNodeProbe.cjsEsmParity.equal?'match':'MISMATCH'):'not compared';const s=[e.node.cjs&&e.node.cjs.status,e.node.esm&&e.node.esm.status,e.browserConditionNodeProbe.browserCjs&&e.browserConditionNodeProbe.browserCjs.status,e.browserConditionNodeProbe.browserEsm&&e.browserConditionNodeProbe.browserEsm.status].filter(Boolean).join(', ');return '| '+e.export+' | '+s+' | '+n+' | '+b+' |';});
 const markdown=['# Runtime export-symbol parity report','','> Browser-conditioned targets are executed in Node with the browser condition; this is not browser integration evidence.','',
  '- Package exports probed: **'+report.exportCount+'**','- Node CJS loaded: **'+report.summary.nodeCjsLoaded+'**','- Node ESM loaded: **'+report.summary.nodeEsmLoaded+'**',
  '- Node CJS/ESM comparisons: **'+report.summary.nodeParityCompared+'**','- Node parity mismatches: **'+report.summary.nodeParityMismatches+'**',
  '- Browser-conditioned CJS/ESM loaded: **'+report.summary.browserConditionCjsLoaded+' / '+report.summary.browserConditionEsmLoaded+'**',
  '- Async CommonJS bridges: **'+report.summary.asyncCjsBridges+'**','- Non-JavaScript targets skipped: **'+report.summary.nonJavaScriptTargets+'**','- Environment-dependent probes: **'+report.summary.environmentDependent+'**','- Failed probes: **'+report.summary.failed+'**','',
  '| Export | Probe status | Node CJS/ESM | Browser-conditioned CJS/ESM |','|---|---|---|---|',...rows,'',
  '## Interpretation','','Matching export names are structural evidence only, not behavioral equivalence. CommonJS targets that return a Promise are awaited for namespace comparison and counted as async bridges; this does not establish synchronous require compatibility. Browser-conditioned probes cannot establish DOM, worker, graphics, security-context or browser-version behavior. Environment-dependent results remain distinct from unexpected failures.',''].join('\n');
 const jsonPath=path.join(reports,'runtime-export-parity.json'),mdPath=path.join(reports,'runtime-export-parity.md');
 if(process.argv.includes('--check')){const stale=[];if(!fs.existsSync(jsonPath)||fs.readFileSync(jsonPath,'utf8')!==json)stale.push('reports/runtime-export-parity.json');if(!fs.existsSync(mdPath)||fs.readFileSync(mdPath,'utf8')!==markdown)stale.push('reports/runtime-export-parity.md');if(stale.length){console.error('Runtime export parity report is stale. Run npm run audit:exports.');stale.forEach(file=>console.error('  '+file));process.exitCode=1;}}
 else{fs.writeFileSync(jsonPath,json);fs.writeFileSync(mdPath,markdown);}
 console.log('Runtime export-symbol probe: '+(report.summary.nodeParityMismatches||report.summary.failed?'REVIEW':'COMPLETE'));
 console.log('  Exports: '+report.exportCount+'; comparisons: '+report.summary.nodeParityCompared+'; mismatches: '+report.summary.nodeParityMismatches+'; environment-dependent: '+report.summary.environmentDependent+'; failed: '+report.summary.failed);
 console.log('  Async CJS bridges: '+report.summary.asyncCjsBridges+'; non-JavaScript targets skipped: '+report.summary.nonJavaScriptTargets);
 const mismatches=entries.filter(entry=>entry.node.cjsEsmParity&&!entry.node.cjsEsmParity.equal);
 for(const entry of mismatches)console.log('  MISMATCH '+entry.export+' | CJS-only: '+entry.node.cjsEsmParity.onlyLeft.slice(0,4).join(', ')+' | ESM-only: '+entry.node.cjsEsmParity.onlyRight.slice(0,4).join(', '));
 for(const entry of entries){
  for(const [format,result] of Object.entries(entry.node)){
   if(result&&result.status==='failed')console.log('  FAILED '+entry.export+' '+format+' | '+(result.error&&result.error.code||'')+' '+(result.error&&result.error.message||''));
   if(result&&result.status==='environment-dependent')console.log('  ENVIRONMENT-DEPENDENT '+entry.export+' '+format+' | '+(result.error&&result.error.code||'')+' '+(result.error&&result.error.message||''));
  }
  for(const [format,result] of Object.entries(entry.browserConditionNodeProbe)){
   if(result&&result.status==='failed')console.log('  FAILED '+entry.export+' '+format+' | '+(result.error&&result.error.code||'')+' '+(result.error&&result.error.message||''));
   if(result&&result.status==='environment-dependent')console.log('  ENVIRONMENT-DEPENDENT '+entry.export+' '+format+' | '+(result.error&&result.error.code||'')+' '+(result.error&&result.error.message||''));
  }
 }
 if(process.argv.includes('--strict')&&(report.summary.nodeParityMismatches||report.summary.failed))process.exitCode=1;
}
if(require.main===module)run();
module.exports={resolveConditionalTarget,replaceWildcard,expandPattern,concreteExports,classifyFailure,normalizeRuntimeNames,isJavaScriptTarget,mergeDefaultObjectNames,compareCjsEsmNames,compareNames};
