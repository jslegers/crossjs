'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {isRuntimeSource,classifyPath,classifyWithInventory,auditArchitecture,renderMarkdown}=require('../../../scripts/architecture/audit-layer-boundaries.cjs');
const config=require('../../../conformance/module-architecture.json');
const architecture=require('../../../conformance/core-architecture.json');

test('inventory excludes docs/examples but includes native source',()=>{
 assert.equal(isRuntimeSource('src/util/storage.cjs'),true);
 assert.equal(isRuntimeSource('src/node/canvas/src/Canvas.cc'),true);
 assert.equal(isRuntimeSource('src/es/docs/API.md'),false);
 assert.equal(isRuntimeSource('src/web/examples/demo.mjs'),false);
 assert.equal(isRuntimeSource('docs/CORE-ARCHITECTURE.md'),false);
});
test('most-specific path rule wins and mixed util remains unclassified',()=>{
 assert.equal(classifyPath('src/node/canvas/src/Canvas.cc',config).layer,'env');
 assert.equal(classifyPath('src/node/buffer.mjs',config).layer,'compat');
 assert.equal(classifyPath('src/util/storage.cjs',config).classification,'unclassified');
 assert.equal(classifyPath('src/shared/internal/curry.cjs',config).layer,'shared');
});
test('upward, shared, unclassified, vendor and package observations are reported in report-only mode',()=>{
 const graph={files:[{path:'src/compat/a.mjs'},{path:'src/domain/b.mjs'},{path:'src/shared/c.mjs'},{path:'src/foundation/d.mjs'},{path:'src/util/legacy.mjs',vendor:true},{path:'src/web/a.mjs'},{path:'src/util/io/gltf/upstream/Source/foo.js'},{path:'vendor/node_modules/undici/index.js',vendor:true}],edges:[
 {from:'src/compat/a.mjs',to:'src/domain/b.mjs',kind:'import-statement'},
 {from:'src/domain/b.mjs',to:'src/compat/a.mjs',kind:'import-statement'},
 {from:'src/shared/c.mjs',to:'src/foundation/d.mjs',kind:'import-statement'},
 {from:'src/domain/b.mjs',to:'src/util/legacy.mjs',kind:'require-call',vendorBoundary:true},
 {from:'src/domain/b.mjs',package:'gpu.js',specifier:'gpu.js',status:'optional-package',optional:true,kind:'require-call'},
 {from:'src/web/a.mjs',to:'vendor/node_modules/undici/index.js',specifier:'../../vendor/node_modules/undici/index.js',status:'resolved',kind:'dynamic-import',vendorBoundary:true},
 {from:'vendor/node_modules/undici/index.js',package:'@fastify/busboy',specifier:'@fastify/busboy',status:'undeclared-or-unclassified-package',kind:'import-statement'},
 {from:'src/util/io/gltf/upstream/Source/foo.js',package:'@cesium/core',specifier:'@cesium/core',status:'undeclared-or-unclassified-package',kind:'import-statement'}],
 cycles:[{members:['a','b']}],unresolved:[{kind:'computed-require'}]};
 const r=auditArchitecture({graph,allPaths:graph.files.map(f=>f.path),config,architecture,packageJson:{files:['src/','vendor/'],dependencies:{},optionalDependencies:{},peerDependencies:{'gpu.js':'^2.24.1',indexeddb:'0.0.1'},peerDependenciesMeta:{'gpu.js':{optional:true}}}});
 assert.equal(r.status,'report-only');assert.equal(r.policyEnforced,false);
 assert.equal(r.upwardDependencies.length,1);assert.equal(r.sharedDependencyViolations.length,1);
 assert.equal(r.unclassifiedDependencyEdges.length,1);assert.equal(r.vendorEdges.length,3);assert.equal(r.productionVendorBoundaryEdges.length,1);assert.equal(r.packageContentPolicy.includesVendor,true);assert.equal(r.summary.publishedVendorPackageImports,1);
 assert.equal(r.productionPackageCandidates.length,2);assert.equal(r.externalPackageEdges.length,3);assert.equal(r.externalPackageEdges.find(x=>x.package==='gpu.js').sourceScope,'published-source-candidate');assert.equal(r.externalPackageEdges.find(x=>x.package==='@fastify/busboy').sourceScope,'vendor-staging');assert.equal(r.externalPackageEdges.find(x=>x.package==='@fastify/busboy').publishedInPackage,true);assert.equal(r.externalPackageEdges.find(x=>x.package==='@cesium/core').resolution,'build-time-alias-to-local-source');assert.equal(r.summary.cycles,1);
 assert.equal(r.summary.unresolvedLoaderSites,1);assert.match(renderMarkdown(r),/External package imports/);assert.match(renderMarkdown(r),/Interpretation limits/);
});
test('removed Undici runtime loading has no stale computed-loader staging evidence',()=>{
 const graph={files:[{path:'src/web/http-adapters.js'}],edges:[],cycles:[],unresolved:[{from:'src/web/http-adapters.js',kind:'computed-dynamic-import',line:9,expression:'undiciSpecifier'}]};
 const r=auditArchitecture({graph,allPaths:['src/web/http-adapters.js','vendor/node_modules/undici/index.js'],config,architecture,packageJson:{files:['src/','vendor/'],dependencies:{},optionalDependencies:{},peerDependencies:{}}});
 assert.equal(config.computedLoaderMappings.length,0);
 assert.equal(r.productionVendorBoundaryEdges.length,0);
});
test('layer ordering comes from normative architecture registry',()=>{
 const altered=JSON.parse(JSON.stringify(architecture));
 const layers=altered.dependency_model.ordered_layers;
 const compat=layers.find(layer=>layer.id==='compat'),domain=layers.find(layer=>layer.id==='domain');
 [compat.order,domain.order]=[domain.order,compat.order];
 const graph={files:[{path:'src/compat/a.mjs'},{path:'src/domain/b.mjs'}],edges:[{from:'src/compat/a.mjs',to:'src/domain/b.mjs',kind:'import-statement'}],cycles:[],unresolved:[]};
 const r=auditArchitecture({graph,allPaths:graph.files.map(f=>f.path),config,architecture:altered,packageJson:{dependencies:{},optionalDependencies:{},peerDependencies:{}}});
 assert.equal(r.upwardDependencies.length,0);
});

test('module-level ownership inventory overrides provisional path rules and preserves split edges',()=>{
 const inventory={
  runtimeModules:[
   {path:'src/util/dtype.cjs',targetLayers:['foundation'],targetOwnerDecision:'foundation',ownershipStatus:'reviewed-provisional-sample',evidenceStatus:'reviewed',confidence:'High'},
   {path:'src/util/io/portable.cjs',targetLayers:['shared','interoperability'],targetOwnerDecision:'split',ownershipStatus:'reviewed-provisional-sample',evidenceStatus:'reviewed',confidence:'Medium'},
   {path:'src/util/legacy.mjs',targetLayers:[],targetLayer:null,targetOwnerDecision:'unresolved fixture',ownershipStatus:'unresolved',evidenceStatus:'reviewed',confidence:'Medium'},
   {path:'src/util/composition-root.mjs',targetLayers:[],targetLayer:'layerless-composition-root',targetOwnerDecision:'layerless composition root',ownershipStatus:'reviewed-provisional-sample',evidenceStatus:'reviewed',confidence:'High'}
  ],
  supportingArtifacts:[{path:'src/node/canvas/build.cjs',artifactRole:'native-build-configuration',confidence:'High'}]
 };
 assert.equal(classifyWithInventory('src/util/dtype.cjs',config,inventory).layer,'foundation');
 assert.deepEqual(classifyWithInventory('src/util/io/portable.cjs',config,inventory).layers,['shared','interoperability']);
 assert.equal(classifyWithInventory('src/node/canvas/build.cjs',config,inventory).classification,'supporting');
 const paths=inventory.runtimeModules.map(x=>x.path).concat('src/node/canvas/build.cjs','src/compat/facade.mjs','src/foundation/storage.mjs');
 const graph={files:paths.map(path=>({path})),edges:[
  {from:'src/compat/facade.mjs',to:'src/util/dtype.cjs',kind:'import-statement'},
  {from:'src/util/io/portable.cjs',to:'src/util/dtype.cjs',kind:'import-statement'},
  {from:'src/util/dtype.cjs',to:'src/util/legacy.mjs',kind:'import-statement'},
  {from:'src/util/composition-root.mjs',to:'src/util/dtype.cjs',kind:'import-statement'},
  {from:'src/compat/facade.mjs',to:'src/util/composition-root.mjs',kind:'import-statement'}
 ],cycles:[],unresolved:[]};
 const r=auditArchitecture({graph,allPaths:paths,config,architecture,packageJson:{files:['src/']},moduleInventory:inventory});
 assert.equal(r.upwardDependencies.length,1);
 assert.equal(r.ambiguousOwnershipEdges.length,1);
 assert.equal(r.ambiguousOwnershipEdges[0].potentialSharedViolation,true);
 assert.equal(r.unclassifiedDependencyEdges.length,1);
 assert.equal(r.compositionRootEdges.length,1);
 assert.equal(r.layerlessTargetEdges.length,1);
 assert.equal(r.summary.multiOwnerFiles,1);
 assert.equal(r.summary.layerlessRuntimeFiles,1);
 assert.equal(r.summary.supportingFiles,1);
 assert.match(renderMarkdown(r),/Ambiguous ownership edges/);
});
test('report-only markdown does not claim compliance or authorize moves',()=>{
 const r=auditArchitecture({graph:{files:[],edges:[],cycles:[],unresolved:[]},allPaths:[],config,architecture,packageJson:{dependencies:{},optionalDependencies:{},peerDependencies:{}}});
 assert.match(renderMarkdown(r),/report-only/);assert.match(renderMarkdown(r),/not a conformance verdict or authorization/);
});

test('per-edge split-owner overrides are validated and remove false ambiguity without waiving layer rules',()=>{
 const localConfig={...config,dependencyEdgeOverrides:[{from:'src/util/split.mjs',to:'src/env/provider.mjs',kind:'import-statement',fromLayer:'env',toLayer:'env',reason:'The secure-provider branch belongs to env.',evidence:'source-review'}]};
 const inventory={runtimeModules:[{path:'src/util/split.mjs',targetLayers:['shared','env'],targetOwnerDecision:'split',ownershipStatus:'reviewed',evidenceStatus:'reviewed',confidence:'High'},{path:'src/env/provider.mjs',targetLayers:['env'],targetOwnerDecision:'env',ownershipStatus:'reviewed',evidenceStatus:'reviewed',confidence:'High'}],supportingArtifacts:[]};
 const graph={files:[{path:'src/util/split.mjs'},{path:'src/env/provider.mjs'}],edges:[{from:'src/util/split.mjs',to:'src/env/provider.mjs',kind:'import-statement'}],cycles:[],unresolved:[]};
 const r=auditArchitecture({graph,allPaths:graph.files.map(x=>x.path),config:localConfig,architecture,packageJson:{files:['src/']},moduleInventory:inventory});
 assert.equal(r.ambiguousOwnershipEdges.length,0);assert.equal(r.adjudicatedDependencyEdges.length,1);assert.equal(r.sharedDependencyViolations.length,0);assert.equal(r.upwardDependencies.length,0);assert.equal(r.adjudicatedDependencyEdges[0].fromLayer,'env');
 const invalid={...localConfig,dependencyEdgeOverrides:[{...localConfig.dependencyEdgeOverrides[0],fromLayer:'foundation'}]};
 const bad=auditArchitecture({graph,allPaths:graph.files.map(x=>x.path),config:invalid,architecture,packageJson:{files:['src/']},moduleInventory:inventory});
 assert.equal(bad.unclassifiedDependencyEdges.length,1);assert.match(bad.unclassifiedDependencyEdges[0].overrideError,/not declared/);
 const stale={...localConfig,dependencyEdgeOverrides:[{from:'src/missing.mjs',to:'src/env/provider.mjs',kind:'import-statement',fromLayer:'env',toLayer:'env',reason:'stale'}]};
 const staleReport=auditArchitecture({graph,allPaths:graph.files.map(x=>x.path),config:stale,architecture,packageJson:{files:['src/']},moduleInventory:inventory});
 assert.equal(staleReport.staleDependencyEdgeOverrides.length,1);
});
