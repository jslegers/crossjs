'use strict';
var cp=require('child_process');var r=cp.spawnSync(process.execPath,['--test','test/node/rc2-parity.test.mjs'],{stdio:'inherit'});process.exit(r.status||0);
