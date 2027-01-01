'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const dependencyGraph=require('../ci/generate-dependency-graph.cjs');
const ROOT=path.resolve(__dirname,'../..');
const SOURCE_EXTENSIONS=new Set(['.js','.mjs','.cjs','.ts','.mts','.cts','.c','.cc','.cpp','.h','.hh','.hpp','.rs','.py','.php','.clj','.cljs','.java','.kt','.swift','.go','.zig','.cu','.cuh']);

function trackedPaths(root=ROOT){return execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean).sort();}
function isRuntimeSource(file,extensions=SOURCE_EXTENSIONS){return file.startsWith('src/')&&!file.split('/').some(s=>s==='docs'||s==='examples')&&extensions.has(path.posix.extname(file).toLowerCase());}
function classifyPath(file,config){
 const role=(config.roleRules||[]).filter(r=>(r.prefix&&file.startsWith(r.prefix))||(r.contains&&file.includes(r.contains))).sort((a,b)=>(b.prefix||b.contains).length-(a.prefix||a.contains).length)[0];
 if(role)return {path:file,role:role.role,layer:null,classification:'supporting',confidence:'not-applicable',ruleId:role.id,vendorReview:false};
 const rule=(config.rules||[]).filter(r=>file.startsWith(r.prefix)).sort((a,b)=>b.prefix.length-a.prefix.length)[0];
 return rule?{path:file,role:rule.role,layer:rule.layer,classification:rule.classification,confidence:rule.confidence,ruleId:rule.id,vendorReview:false}:{path:file,role:'runtime-source',layer:null,classification:'unclassified',confidence:'none',ruleId:null,vendorReview:false};
}
function auditArchitecture({graph,allPaths,config,architecture,packageJson}){
 const order=new Map(architecture.dependency_model.ordered_layers.map(l=>[l.id,l.order]));
 const graphFiles=new Map((graph.files||[]).map(f=>[f.path,f]));
 const files=allPaths.filter(f=>isRuntimeSource(f)).map(f=>{
  const x=classifyPath(f,config),g=graphFiles.get(f);
  x.generated=g?g.generated===true:false;
  x.vendor=(g?g.vendor===true:false)||(config.vendorPrefixes||[]).some(p=>f.startsWith(p))||/(?:^|\/)vendor(?:\/|$)/.test(f);
  x.vendorReview=x.vendor;x.productionShippedCandidate=true;
  if(x.vendor)x.provenanceStatus='review-required';
  return x;
 });
 const byPath=new Map(files.map(f=>[f.path,f]));
 const upward=[],shared=[],unclassified=[],vendor=[],externalPackageEdges=[],sharedExternalPackageEdges=[],productionVendorBoundaryEdges=[];
 const packageStatuses=new Set(['dependency','optional-package','peer-package','dev-dependency','undeclared-or-unclassified-package']);
 const packageFiles=packageJson.files||[];
 const included=(dir)=>packageFiles.some(entry=>entry===dir||entry===dir.slice(0,-1)||entry.startsWith(dir));
 const isVendor=(file)=>!!file&&((graphFiles.get(file)||{}).vendor===true||(config.vendorPrefixes||[]).some(prefix=>file.startsWith(prefix))||file.split('/').includes('vendor'));
 for(const e of graph.edges||[]){
  const a=byPath.get(e.from),fromVendor=isVendor(e.from),toVendor=isVendor(e.to);
  if(packageStatuses.has(e.status)){
   const sourceScope=e.from.startsWith('src/')?'published-source-candidate':e.from.startsWith('vendor/')?'vendor-staging':'development-or-other';
   const override=(config.packageImportOverrides||[]).find(rule=>e.from.startsWith(rule.fromPrefix)&&rule.package===(e.package||e.specifier));
   const item={from:e.from,package:e.package||null,specifier:e.specifier||null,status:e.status,optional:e.optional===true,kind:e.kind||null,sourceScope,publishedInPackage:sourceScope==='published-source-candidate'?included('src/'):sourceScope==='vendor-staging'?included('vendor/'):false,resolution:override?override.resolution:'unresolved-or-not-audited',resolvedTo:override?override.resolvedTo:null,buildScript:override?override.buildScript:null};
   externalPackageEdges.push(item);
   if(a&&a.layer==='shared')sharedExternalPackageEdges.push(item);
  }
  if(e.from.startsWith('src/')&&e.to&&e.to.startsWith('vendor/'))productionVendorBoundaryEdges.push({from:e.from,to:e.to,specifier:e.specifier,kind:e.kind,status:e.status,evidence:'static-graph'});
  if(e.vendorBoundary||fromVendor||toVendor)vendor.push({from:e.from,to:e.to||null,specifier:e.specifier,kind:e.kind,status:e.status,fromVendor,toVendor});
  if(!e.to)continue;const b=byPath.get(e.to);if(!a||!b)continue;
  if(a.layer==='shared'&&b.layer!=='shared')shared.push({from:e.from,to:e.to,kind:e.kind});
  else if(a.layer&&b.layer&&a.layer!=='shared'&&b.layer!=='shared'&&order.has(a.layer)&&order.has(b.layer)&&order.get(a.layer)<order.get(b.layer))upward.push({from:e.from,fromLayer:a.layer,to:e.to,toLayer:b.layer,kind:e.kind});
  else if((!a.layer||!b.layer)&&(a.role==='runtime'||b.role==='runtime'))unclassified.push({from:e.from,fromLayer:a.layer,to:e.to,toLayer:b.layer,kind:e.kind});
  
 }
 for(const mapping of config.computedLoaderMappings||[])if(byPath.has(mapping.from))productionVendorBoundaryEdges.push({...mapping,evidence:mapping.evidence||'manual-source-inspection',status:'computed-loader-mapping'});
 const packages=[];
 for(const field of ['dependencies','optionalDependencies','peerDependencies'])for(const [name,version] of Object.entries(packageJson[field]||{}))packages.push({name,version,manifestField:field,optional:field==='optionalDependencies'||packageJson.peerDependenciesMeta?.[name]?.optional===true,classification:'review-required'});
 const counts={};for(const f of files){const k=f.layer||f.classification;counts[k]=(counts[k]||0)+1;}
 return {schemaVersion:1,generatedAt:'deterministic',status:'report-only',policyEnforced:false,source:'git-tracked runtime/native source files and existing dependency graph',summary:{runtimeSourceFiles:files.length,classifiedFiles:files.filter(f=>f.layer).length,unclassifiedFiles:files.filter(f=>f.classification==='unclassified').length,supportingFiles:files.filter(f=>f.classification==='supporting').length,vendorFiles:files.filter(f=>f.vendor).length,upwardDependencies:upward.length,sharedDependencyViolations:shared.length,unclassifiedDependencyEdges:unclassified.length,vendorEdges:vendor.length,cycles:(graph.cycles||[]).length,unresolvedLoaderSites:(graph.unresolved||[]).length,productionPackageCandidates:packages.length,externalPackageImports:externalPackageEdges.length,publishedSourcePackageImports:externalPackageEdges.filter(x=>x.sourceScope==='published-source-candidate').length,publishedVendorPackageImports:externalPackageEdges.filter(x=>x.sourceScope==='vendor-staging'&&x.publishedInPackage).length,developmentPackageImports:externalPackageEdges.filter(x=>!x.publishedInPackage).length,sharedExternalPackageImports:sharedExternalPackageEdges.length,productionVendorBoundaryEdges:productionVendorBoundaryEdges.length},countsByLayer:counts,files,upwardDependencies:upward,sharedDependencyViolations:shared,unclassifiedDependencyEdges:unclassified,vendorEdges:vendor,externalPackageEdges,sharedExternalPackageEdges,productionVendorBoundaryEdges,packageContentPolicy:{includesSrc:included('src/'),includesVendor:included('vendor/'),vendorStagingTrackedFiles:allPaths.filter(file=>file.startsWith('vendor/')).length},cycles:graph.cycles||[],unresolvedLoaderSites:graph.unresolved||[],productionPackageCandidates:packages,interpretationLimits:['Initial path rules are provisional, not approved module ownership.','src/util remains deliberately unclassified because it has multiple responsibilities.','Static import edges do not prove conditional runtime reachability.','Computed/unresolved loaders are review sites, not invented edges.','Vendor detection is a provenance signal, not proof of license violation or production use.','Package candidates require content/runtime inspection.','This report does not authorize source moves or public export changes.']};
}
function renderMarkdown(r){
 const rows=Object.entries(r.countsByLayer).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>'| '+k+' | '+v+' |');
 return ['# CrossJS architecture layer audit','', '> Generated report-only inventory. It is not a conformance verdict or authorization to move files.','',...Object.entries(r.summary).map(([k,v])=>'- '+k+': **'+v+'**'),'','## Classification counts','','| Classification | Files |','|---|---:|',...rows,'','## Upward dependencies','',...(r.upwardDependencies.length?r.upwardDependencies.map(x=>'- `'+x.from+'` ('+x.fromLayer+') → `'+x.to+'` ('+x.toLayer+')'):['- None detected among currently classified modules.']),'','## Shared-root dependency observations','',...(r.sharedDependencyViolations.length?r.sharedDependencyViolations.map(x=>'- `'+x.from+'` → `'+x.to+'`'):['- None detected among currently classified modules.']),'','## Unclassified dependency edges','',...(r.unclassifiedDependencyEdges.length?r.unclassifiedDependencyEdges.map(x=>'- `'+x.from+'` → `'+x.to+'`'):['- None detected.']),'','## Vendor/provenance edges','',...(r.vendorEdges.length?r.vendorEdges.map(x=>'- `'+x.from+'` → `'+x.to+'`'):['- None detected.']),'','## Package-content boundary','', '- src included in package: **'+r.packageContentPolicy.includesSrc+'**', '- vendor included in package: **'+r.packageContentPolicy.includesVendor+'**', '- tracked files under vendor/: **'+r.packageContentPolicy.vendorStagingTrackedFiles+'**', '', '## Production source imports from vendor staging','',...(r.productionVendorBoundaryEdges.length?r.productionVendorBoundaryEdges.map(x=>'- `'+x.from+'` → `'+x.to+'` ('+x.kind+')'):['- None detected.']),'','## External package imports by source scope','', ...['published-source-candidate','vendor-staging','development-or-other'].map(scope=>'- '+scope+': **'+r.externalPackageEdges.filter(x=>x.sourceScope===scope).length+'**'), '', '## External package imports','',...(r.externalPackageEdges.length?r.externalPackageEdges.map(x=>'- `'+x.from+'` → `'+(x.package||x.specifier)+'` ('+x.status+'; '+x.sourceScope+'; published='+x.publishedInPackage+')'):['- None detected.']),'','## Shared-root external package imports','',...(r.sharedExternalPackageEdges.length?r.sharedExternalPackageEdges.map(x=>'- `'+x.from+'` → `'+(x.package||x.specifier)+'` ('+x.status+')'):['- None detected.']),'','## Package candidates','',...(r.productionPackageCandidates.length?r.productionPackageCandidates.map(x=>'- `'+x.name+'` ('+x.manifestField+'; optional='+x.optional+') — review required'):['- None.']),'','## Interpretation limits','',...r.interpretationLimits.map(x=>'- '+x),''].join('\n');
}
async function main(){
 const graph=await dependencyGraph.generate(ROOT),allPaths=trackedPaths(ROOT);
 const architecture=JSON.parse(fs.readFileSync(path.join(ROOT,'conformance/core-architecture.json'),'utf8'));
 const config=JSON.parse(fs.readFileSync(path.join(ROOT,'conformance/module-architecture.json'),'utf8'));
 const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
 const report=auditArchitecture({graph,allPaths,config,architecture,packageJson:pkg});
 fs.mkdirSync(path.join(ROOT,'reports'),{recursive:true});
 fs.writeFileSync(path.join(ROOT,'reports/architecture-layer-audit.json'),JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync(path.join(ROOT,'reports/architecture-layer-audit.md'),renderMarkdown(report));
 console.log('Architecture layer audit (report-only): '+report.summary.runtimeSourceFiles+' source files; '+report.summary.classifiedFiles+' classified; '+report.summary.unclassifiedFiles+' unclassified; '+report.summary.upwardDependencies+' upward edges; '+report.summary.vendorFiles+' vendor-review files; '+report.summary.externalPackageImports+' external package import edges.');
 console.log('Layer counts: '+JSON.stringify(report.countsByLayer));
}
if(require.main===module)main().catch(e=>{console.error(e&&e.stack||e);process.exitCode=1;});
module.exports={trackedPaths,isRuntimeSource,classifyPath,auditArchitecture,renderMarkdown};
