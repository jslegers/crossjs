/**
 * Native Node.js https API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.https
 * @publicApi
 */
'use strict';
module.exports = require('node:https');
