'use strict';

// Memento and Turnstile historically require the package name "destructible".
// Keep that import local to the Bigeasy dependency tree while sharing the one
// CrossJS implementation and avoiding a second copy of the source.
module.exports = require('../../destructible/destructible.cjs');
