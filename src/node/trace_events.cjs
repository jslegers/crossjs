/**
 * Native Node.js tracing category and tracing-session API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.trace_events
 * @publicApi
 */
'use strict';
module.exports = require('node:trace_events');
