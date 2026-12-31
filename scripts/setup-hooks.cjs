'use strict';
const cp=require('child_process');
const r=cp.spawnSync('git',['config','core.hooksPath','.githooks'],{stdio:'inherit'});
if(r.status!==0){console.error('Could not configure Git hooks. Run: git config core.hooksPath .githooks');process.exit(r.status||1);}
console.log('Git hooks enabled: .githooks/pre-commit regenerates API docs and validates API metadata before each commit.');
