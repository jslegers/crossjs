'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {isRuntimeSource,classifyPath,auditArchitecture,renderMarkdown}=require('../../../scripts/architecture/audit-layer-boundaries.cjs');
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
test('manual computed-loader evidence exposes the Undici staging runtime path',()=>{
 const graph={files:[{path:'src/web/http-adapters.js'}],edges:[],cycles:[],unresolved:[{from:'src/web/http-adapters.js',kind:'computed-dynamic-import',line:9,expression:'undiciSpecifier'}]};
 const r=auditArchitecture({graph,allPaths:['src/web/http-adapters.js','vendor/node_modules/undici/index.js'],config,architecture,packageJson:{files:['src/','vendor/'],dependencies:{},optionalDependencies:{},peerDependencies:{}}});
 assert.equal(r.productionVendorBoundaryEdges.length,1);
 assert.equal(r.productionVendorBoundaryEdges[0].to,'vendor/node_modules/undici/index.js');
 assert.equal(r.productionVendorBoundaryEdges[0].status,'computed-loader-mapping');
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
test('report-only markdown does not claim compliance or authorize moves',()=>{
 const r=auditArchitecture({graph:{files:[],edges:[],cycles:[],unresolved:[]},allPaths:[],config,architecture,packageJson:{dependencies:{},optionalDependencies:{},peerDependencies:{}}});
 assert.match(renderMarkdown(r),/report-only/);assert.match(renderMarkdown(r),/not a conformance verdict or authorization/);
});
