/**

 * Native Node.js stream/promises API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.stream.promises
 * Native Node.js stream promise utilities passthrough.
 * @module node.stream_promises
 * @publicApi
 */
'use strict';
module.exports = require('node:stream/promises');
