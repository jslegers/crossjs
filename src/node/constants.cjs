/**
 * Native Node.js platform and system constants API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.constants
 * @publicApi
 */
'use strict';
module.exports = require('node:constants');
