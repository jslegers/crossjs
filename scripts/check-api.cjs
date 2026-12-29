'use strict';
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const pkg=require(path.join(root,'package.json'));
const db=require(path.join(root,'compatibility.json'));
const core=require(path.join(root,'index.cjs'));
const errors=[],warnings=[];
for(const [name,target] of Object.entries(pkg.exports||{})){
  const paths=typeof target==='string'?[target]:Object.values(target).filter(v=>typeof v==='string'&&v.startsWith('.'));
  for(const p of paths)if(!fs.existsSync(path.join(root,p)))errors.push(\`Export \${name} points to missing file \${p}\`);
}
for(const f of db.features){
  if(f.status==='planned')continue;
  const parts=f.id.split('.'),domain=parts[0],slug=parts.slice(1).join('-').replace(/[A-Z]/g,m=>'-'+m.toLowerCase());
  const candidates=[
    path.join(root,'src','polyfills',domain,slug+'.cjs'),
    path.join(root,'modules',domain,slug+'.cjs'),
    path.join(root,'modules',domain,'src',slug+'.js'),
    path.join(root,'modules',domain,'cjs',slug+'.cjs')
  ];
  if(!candidates.some(fs.existsSync))errors.push(\`Feature \${f.id} is marked \${f.status} but has no implementation source\`);
}
for(const id of Object.keys(core.polyfills)){if(!db.features.some(f=>f.id===id))errors.push(\`Registered core feature \${id} is missing from compatibility.json\`);}
const docs=fs.readFileSync(path.join(root,'docs/API.md'),'utf8');
const src=path.join(root,'src');let annotated=0;
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(?:cjs|mjs)$/.test(e.name)){const s=fs.readFileSync(p,'utf8');for(const m of s.matchAll(/\/\*\*([\s\S]*?)\*\//g))if(/@publicApi\b/.test(m[1])){annotated++;const title=(m[1].match(/@(?:function|class|module)\s+([^\s*]+)/)||[])[1];if(title&&!docs.includes(title))errors.push(\`JSDoc public API entry \${title} missing from docs/API.md (\${path.relative(root,p)})\`);}}}}
walk(src);
if(!annotated)errors.push('No @publicApi JSDoc annotations found');
if(!docs.includes(\`Generated JSDoc entries: \${annotated}\`))errors.push('API docs are stale; run npm run docs');
const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');if(!/## Missing and incomplete features/i.test(readme))errors.push('README must contain a Missing and incomplete features section');
const result={status:errors.length?'failed':'passed',publicJSDocEntries:annotated,registeredFeatures:Object.keys(core.polyfills).length,compatibilityRecords:db.features.length,packageExports:Object.keys(pkg.exports||{}).length,errors,warnings};
fs.mkdirSync(path.join(root,'reports'),{recursive:true});fs.writeFileSync(path.join(root,'reports/api-accuracy.json'),JSON.stringify(result,null,2)+'\n');
console.log(\`API accuracy: \${result.status}; \${annotated} JSDoc entries, \${result.registeredFeatures} registered features, \${result.packageExports} package exports.\`);if(errors.length){console.error(errors.join('\n'));process.exit(1);}
