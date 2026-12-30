'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function arrayBuffer() { throw unavailable('stream-consumers.arrayBuffer'); }
function blob() { throw unavailable('stream-consumers.blob'); }
function buffer() { throw unavailable('stream-consumers.buffer'); }
function json() { throw unavailable('stream-consumers.json'); }
function text() { throw unavailable('stream-consumers.text'); }
module.exports = { arrayBuffer, blob, buffer, json, text };
