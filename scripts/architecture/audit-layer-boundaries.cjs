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
function classifyWithInventory(file,config,moduleInventory){
 const runtime=(moduleInventory?.runtimeModules||[]).find(item=>item.path===file);
 if(runtime){
  const layers=Array.isArray(runtime.targetLayers)?runtime.targetLayers.filter(Boolean):runtime.targetLayer?[runtime.targetLayer]:[];
  return {path:file,role:'runtime',layer:layers.length===1?layers[0]:null,layers,classification:layers.length===1?'classified':layers.length?'multi-owner':runtime.targetLayer==='layerless-composition-root'?'layerless':'unclassified',confidence:runtime.confidence||'none',ruleId:'module-ownership-inventory',vendorReview:false,ownerDecision:runtime.targetOwnerDecision||null,ownershipStatus:runtime.ownershipStatus||null,evidenceStatus:runtime.evidenceStatus||null};
 }
 const supporting=(moduleInventory?.supportingArtifacts||[]).find(item=>item.path===file);
 if(supporting)return {path:file,role:supporting.artifactRole||'supporting-artifact',layer:null,layers:[],classification:'supporting',confidence:supporting.confidence||'not-applicable',ruleId:'module-ownership-inventory-supporting',vendorReview:false};
 const fallback=classifyPath(file,config);fallback.role='runtime';fallback.layers=fallback.layer?[fallback.layer]:[];return fallback;
}
function auditArchitecture({graph,allPaths,config,architecture,packageJson,moduleInventory=null}){
 const order=new Map(architecture.dependency_model.ordered_layers.map(l=>[l.id,l.order]));
 const graphFiles=new Map((graph.files||[]).map(f=>[f.path,f]));
 const runtimeInventory=new Map((moduleInventory?.runtimeModules||[]).map(item=>[item.path,item]));
 const supportingInventory=new Map((moduleInventory?.supportingArtifacts||[]).map(item=>[item.path,item]));
 const files=allPaths.filter(f=>isRuntimeSource(f)).map(f=>{
  const x=classifyWithInventory(f,config,moduleInventory),g=graphFiles.get(f);
  x.generated=g?g.generated===true:false;
  x.vendor=(g?g.vendor===true:false)||(config.vendorPrefixes||[]).some(p=>f.startsWith(p))||/(?:^|\/)vendor(?:\/|$)/.test(f);
  x.vendorReview=x.vendor;x.productionShippedCandidate=x.role==='runtime';
  if(x.vendor)x.provenanceStatus='review-required';
  return x;
 });
 const byPath=new Map(files.map(f=>[f.path,f]));
 const upward=[],shared=[],unclassified=[],ambiguousOwnershipEdges=[],adjudicatedDependencyEdges=[],matchedDependencyEdgeOverrides=new Set(),staleDependencyEdgeOverrides=[],compositionRootEdges=[],layerlessTargetEdges=[],vendor=[],externalPackageEdges=[],sharedExternalPackageEdges=[],productionVendorBoundaryEdges=[];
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
   if(a&&(a.layers||[]).includes('shared'))sharedExternalPackageEdges.push(item);
  }
  if(e.from.startsWith('src/')&&e.to&&e.to.startsWith('vendor/'))productionVendorBoundaryEdges.push({from:e.from,to:e.to,specifier:e.specifier,kind:e.kind,status:e.status,evidence:'static-graph'});
  if(e.vendorBoundary||fromVendor||toVendor)vendor.push({from:e.from,to:e.to||null,specifier:e.specifier,kind:e.kind,status:e.status,fromVendor,toVendor});
  if(!e.to)continue;
  const b=byPath.get(e.to);if(!a||!b||a.role!=='runtime'||b.role!=='runtime')continue;
  const fromLayers=a.layers|| (a.layer?[a.layer]:[]);
  const toLayers=b.layers|| (b.layer?[b.layer]:[]);
  if(a.classification==='layerless'){
   compositionRootEdges.push({from:e.from,to:e.to,toLayers,kind:e.kind,reason:a.ownerDecision||'explicit layerless composition root'});
   continue;
  }
  if(b.classification==='layerless'){
   layerlessTargetEdges.push({from:e.from,fromLayers,to:e.to,kind:e.kind,reason:b.ownerDecision||'layerless composition root target'});
   continue;
  }
  const edgeOverride=(config.dependencyEdgeOverrides||[]).find(rule=>rule.from===e.from&&rule.to===e.to&&rule.kind===e.kind);
   if(edgeOverride){
    matchedDependencyEdgeOverrides.add(e.from+'\\0'+e.to+'\\0'+e.kind);
    const validFrom=fromLayers.includes(edgeOverride.fromLayer),validTo=toLayers.includes(edgeOverride.toLayer);
    if(!validFrom||!validTo){unclassified.push({from:e.from,fromLayer:edgeOverride.fromLayer,to:e.to,toLayer:edgeOverride.toLayer,kind:e.kind,overrideError:'selected owner is not declared by the module inventory'});continue;}
    const adjudicated={from:e.from,to:e.to,kind:e.kind,fromLayer:edgeOverride.fromLayer,toLayer:edgeOverride.toLayer,reason:edgeOverride.reason,evidence:edgeOverride.evidence};
    if(edgeOverride.fromLayer==='shared'&&edgeOverride.toLayer!=='shared')shared.push(adjudicated);
    else if(edgeOverride.fromLayer!=='shared'&&edgeOverride.toLayer!=='shared'&&order.has(edgeOverride.fromLayer)&&order.has(edgeOverride.toLayer)&&order.get(edgeOverride.fromLayer)<order.get(edgeOverride.toLayer))upward.push(adjudicated);
    else adjudicatedDependencyEdges.push(adjudicated);
    continue;
   }
   if(fromLayers.length>1||toLayers.length>1){
   const pairs=[];
   for(const fromLayer of fromLayers)for(const toLayer of toLayers){
    const fromOrder=order.get(fromLayer),toOrder=order.get(toLayer);
    pairs.push({fromLayer,toLayer,upward:fromLayer!=='shared'&&toLayer!=='shared'&&fromOrder!==undefined&&toOrder!==undefined&&fromOrder<toOrder,sharedViolation:fromLayer==='shared'&&toLayer!=='shared'});
   }
   ambiguousOwnershipEdges.push({from:e.from,to:e.to,fromLayers,toLayers,kind:e.kind,potentialUpward:pairs.some(pair=>pair.upward),potentialSharedViolation:pairs.some(pair=>pair.sharedViolation)});
   continue;
  }
  const fromLayer=fromLayers[0]||null,toLayer=toLayers[0]||null;
  if(fromLayer==='shared'&&toLayer!=='shared')shared.push({from:e.from,to:e.to,kind:e.kind});
  else if(fromLayer&&toLayer&&fromLayer!=='shared'&&toLayer!=='shared'&&order.has(fromLayer)&&order.has(toLayer)&&order.get(fromLayer)<order.get(toLayer))upward.push({from:e.from,fromLayer,to:e.to,toLayer,kind:e.kind});
  else if((!fromLayer||!toLayer)||a.classification==='unclassified'||b.classification==='unclassified')unclassified.push({from:e.from,fromLayer,to:e.to,toLayer,kind:e.kind});
 }
 for(const rule of config.dependencyEdgeOverrides||[]){const key=rule.from+'\\0'+rule.to+'\\0'+rule.kind;if(!matchedDependencyEdgeOverrides.has(key))staleDependencyEdgeOverrides.push({...rule,reason:'configured override has no matching runtime dependency edge'});}
 for(const mapping of config.computedLoaderMappings||[])if(byPath.has(mapping.from))productionVendorBoundaryEdges.push({...mapping,evidence:mapping.evidence||'manual-source-inspection',status:'computed-loader-mapping'});
 const packages=[];
 for(const field of ['dependencies','optionalDependencies','peerDependencies'])for(const [name,version] of Object.entries(packageJson[field]||{}))packages.push({name,version,manifestField:field,optional:field==='optionalDependencies'||packageJson.peerDependenciesMeta?.[name]?.optional===true,classification:'review-required'});
 const counts={};for(const f of files){const k=f.layer||f.classification;counts[k]=(counts[k]||0)+1;}
 return {schemaVersion:1,generatedAt:'deterministic',status:'report-only',policyEnforced:false,source:'git-tracked runtime/native source files classified by the canonical per-module ownership inventory, with provisional path rules only as fallback',summary:{runtimeSourceFiles:files.length,inventoryRuntimeModules:runtimeInventory.size,inventorySupportingArtifacts:supportingInventory.size,classifiedFiles:files.filter(f=>(f.layers||[]).length>0).length,unclassifiedFiles:files.filter(f=>f.role==='runtime'&&f.classification==='unclassified').length,supportingFiles:files.filter(f=>f.classification==='supporting').length,multiOwnerFiles:files.filter(f=>f.classification==='multi-owner').length,vendorFiles:files.filter(f=>f.vendor).length,layerlessRuntimeFiles:files.filter(f=>f.role==='runtime'&&f.classification==='layerless').length,upwardDependencies:upward.length,sharedDependencyViolations:shared.length,ambiguousOwnershipEdges:ambiguousOwnershipEdges.length,adjudicatedDependencyEdges:adjudicatedDependencyEdges.length,staleDependencyEdgeOverrides:staleDependencyEdgeOverrides.length,compositionRootEdges:compositionRootEdges.length,layerlessTargetEdges:layerlessTargetEdges.length,potentialUpwardEdgesAcrossSplits:ambiguousOwnershipEdges.filter(x=>x.potentialUpward).length,potentialSharedViolationsAcrossSplits:ambiguousOwnershipEdges.filter(x=>x.potentialSharedViolation).length,unclassifiedDependencyEdges:unclassified.length,vendorEdges:vendor.length,cycles:(graph.cycles||[]).length,unresolvedLoaderSites:(graph.unresolved||[]).length,productionPackageCandidates:packages.length,externalPackageImports:externalPackageEdges.length,publishedSourcePackageImports:externalPackageEdges.filter(x=>x.sourceScope==='published-source-candidate').length,publishedVendorPackageImports:externalPackageEdges.filter(x=>x.sourceScope==='vendor-staging'&&x.publishedInPackage).length,developmentPackageImports:externalPackageEdges.filter(x=>!x.publishedInPackage).length,sharedExternalPackageImports:sharedExternalPackageEdges.length,productionVendorBoundaryEdges:productionVendorBoundaryEdges.length},countsByLayer:counts,files,upwardDependencies:upward,sharedDependencyViolations:shared,ambiguousOwnershipEdges,adjudicatedDependencyEdges,staleDependencyEdgeOverrides,compositionRootEdges,layerlessTargetEdges,unclassifiedDependencyEdges:unclassified,vendorEdges:vendor,externalPackageEdges,sharedExternalPackageEdges,productionVendorBoundaryEdges,packageContentPolicy:{includesSrc:included('src/'),includesVendor:included('vendor/'),vendorStagingTrackedFiles:allPaths.filter(file=>file.startsWith('vendor/')).length},cycles:graph.cycles||[],unresolvedLoaderSites:graph.unresolved||[],productionPackageCandidates:packages,interpretationLimits:['Canonical module-level ownership overrides provisional prefix rules; path rules are fallback only for unreviewed files.','Multi-owner modules remain explicit; exact source/target owner pairs may be adjudicated per dependency edge with a source-backed dependencyEdgeOverrides record.','Explicit layerless composition roots may depend on owned modules; a layered module depending on a composition root remains a separate review finding.','A clean static layer-edge report does not prove conditional runtime reachability or complete behavioral conformance.','Computed/unresolved loaders are review sites, not invented edges.','Vendor detection is a provenance signal, not proof of license violation or production use.','Package candidates require content/runtime inspection.','Adjudicated edge overrides are not blanket layer exceptions; each must select owners declared by both module records and pass the same dependency-order checks as an unambiguous edge.','This report does not authorize source moves or public export changes.']};
}
function renderMarkdown(r){
 const rows=Object.entries(r.countsByLayer).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>'| '+k+' | '+v+' |');
 return ['# CrossJS architecture layer audit','', '> Generated report-only inventory. It is not a conformance verdict or authorization to move files.','',...Object.entries(r.summary).map(([k,v])=>'- '+k+': **'+v+'**'),'','## Classification counts','','| Classification | Files |','|---|---:|',...rows,'','## Upward dependencies','',...(r.upwardDependencies.length?r.upwardDependencies.map(x=>'- `'+x.from+'` ('+x.fromLayer+') → `'+x.to+'` ('+x.toLayer+')'):['- None detected among currently classified modules.']),'','## Shared-root dependency observations','',...(r.sharedDependencyViolations.length?r.sharedDependencyViolations.map(x=>'- `'+x.from+'` → `'+x.to+'`'):['- None detected among currently classified modules.']),'','## Ambiguous ownership edges','',...(r.ambiguousOwnershipEdges?.length?r.ambiguousOwnershipEdges.map(x=>'- `'+x.from+'` '+JSON.stringify(x.fromLayers)+' → `'+x.to+'` '+JSON.stringify(x.toLayers)+' (potential upward='+x.potentialUpward+'; shared violation='+x.potentialSharedViolation+')'):['- None detected.']),'','## Adjudicated split-owner edges','',...(r.adjudicatedDependencyEdges?.length?r.adjudicatedDependencyEdges.map(x=>'- `'+x.from+'` ('+x.fromLayer+') → `'+x.to+'` ('+x.toLayer+') — '+x.reason):['- None.']),'','## Stale dependency overrides','',...(r.staleDependencyEdgeOverrides?.length?r.staleDependencyEdgeOverrides.map(x=>'- `'+x.from+'` → `'+x.to+'` ('+x.kind+') — '+x.reason):['- None.']),'','## Composition-root edges','',...(r.compositionRootEdges.length?r.compositionRootEdges.map(x=>'- `'+x.from+'` → `'+x.to+'` ('+x.reason+')'):['- None detected.']),'','## Layered-to-composition-root edges','',...(r.layerlessTargetEdges.length?r.layerlessTargetEdges.map(x=>'- `'+x.from+'` → `'+x.to+'` ('+x.reason+')'):['- None detected.']),'','## Unclassified dependency edges','',...(r.unclassifiedDependencyEdges.length?r.unclassifiedDependencyEdges.map(x=>'- `'+x.from+'` → `'+x.to+'`'):['- None detected.']),'','## Vendor/provenance edges','',...(r.vendorEdges.length?r.vendorEdges.map(x=>'- `'+x.from+'` → `'+x.to+'`'):['- None detected.']),'','## Package-content boundary','', '- src included in package: **'+r.packageContentPolicy.includesSrc+'**', '- vendor included in package: **'+r.packageContentPolicy.includesVendor+'**', '- tracked files under vendor/: **'+r.packageContentPolicy.vendorStagingTrackedFiles+'**', '', '## Production source imports from vendor staging','',...(r.productionVendorBoundaryEdges.length?r.productionVendorBoundaryEdges.map(x=>'- `'+x.from+'` → `'+x.to+'` ('+x.kind+')'):['- None detected.']),'','## External package imports by source scope','', ...['published-source-candidate','vendor-staging','development-or-other'].map(scope=>'- '+scope+': **'+r.externalPackageEdges.filter(x=>x.sourceScope===scope).length+'**'), '', '## External package imports','',...(r.externalPackageEdges.length?r.externalPackageEdges.map(x=>'- `'+x.from+'` → `'+(x.package||x.specifier)+'` ('+x.status+'; '+x.sourceScope+'; published='+x.publishedInPackage+')'):['- None detected.']),'','## Shared-root external package imports','',...(r.sharedExternalPackageEdges.length?r.sharedExternalPackageEdges.map(x=>'- `'+x.from+'` → `'+(x.package||x.specifier)+'` ('+x.status+')'):['- None detected.']),'','## Package candidates','',...(r.productionPackageCandidates.length?r.productionPackageCandidates.map(x=>'- `'+x.name+'` ('+x.manifestField+'; optional='+x.optional+') — review required'):['- None.']),'','## Interpretation limits','',...r.interpretationLimits.map(x=>'- '+x),''].join('\n');
}
async function main(){
 const graph=await dependencyGraph.generate(ROOT),allPaths=trackedPaths(ROOT);
 const architecture=JSON.parse(fs.readFileSync(path.join(ROOT,'conformance/core-architecture.json'),'utf8'));
 const config=JSON.parse(fs.readFileSync(path.join(ROOT,'conformance/module-architecture.json'),'utf8'));
 const moduleInventory=JSON.parse(fs.readFileSync(path.join(ROOT,'conformance/module-ownership-inventory.json'),'utf8'));
 const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
 const report=auditArchitecture({graph,allPaths,config,architecture,packageJson:pkg,moduleInventory});
 fs.mkdirSync(path.join(ROOT,'reports'),{recursive:true});
 fs.writeFileSync(path.join(ROOT,'reports/architecture-layer-audit.json'),JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync(path.join(ROOT,'reports/architecture-layer-audit.md'),renderMarkdown(report));
 console.log('Architecture layer audit (report-only): '+report.summary.runtimeSourceFiles+' source files; '+report.summary.classifiedFiles+' classified; '+report.summary.unclassifiedFiles+' unclassified; '+report.summary.upwardDependencies+' upward edges; '+report.summary.vendorFiles+' vendor-review files; '+report.summary.externalPackageImports+' external package import edges.');
 console.log('Layer counts: '+JSON.stringify(report.countsByLayer));
 if(report.upwardDependencies.length)console.log('Upward dependency edges: '+JSON.stringify(report.upwardDependencies));

 if(report.layerlessTargetEdges.length)console.log('Layered-to-composition-root edges: '+JSON.stringify(report.layerlessTargetEdges));
 if(report.sharedDependencyViolations.length)console.log('Shared-root violations: '+JSON.stringify(report.sharedDependencyViolations));
 if(report.ambiguousOwnershipEdges.length)console.log('Split-owner dependency edges: '+JSON.stringify(report.ambiguousOwnershipEdges));
}
if(require.main===module)main().catch(e=>{console.error(e&&e.stack||e);process.exitCode=1;});
module.exports={trackedPaths,isRuntimeSource,classifyPath,classifyWithInventory,auditArchitecture,renderMarkdown};
