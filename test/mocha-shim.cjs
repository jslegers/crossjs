'use strict';
// Compatibility bridge for the original Mocha-style test files using Node's built-in runner.
var test=require('node:test');global.describe=test.describe;global.it=test.it;global.before=test.before;global.after=test.after;global.beforeEach=test.beforeEach;global.afterEach=test.afterEach;
