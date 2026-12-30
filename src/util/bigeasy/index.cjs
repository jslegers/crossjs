'use strict';

/**
 * Public Node.js namespace for Alan Gutierrez's bigeasy modules and the
 * supporting components required by their dependency graph.
 *
 * Every package is internal to this directory. Importing this subpath does
 * not require consumer-installed dependencies and does not affect the
 * browser-safe cross-platform util aggregate.
 *
 * @publicApi
 * @module util.bigeasy
 * @example
 * import { keyify, extant, hashFnv } from 'crossjs/util/bigeasy';
 * const key = keyify.stringify({ b: 2, a: 1 });
 * console.log(extant.coalesce(null, undefined, key));
 * const bytes = new TextEncoder().encode(key);
 * console.log(hashFnv(0, bytes, 0, bytes.length));
 */
const Destructible = require('./destructible/destructible.cjs');
const List = require('./destructible/list.cjs');
const local = name => require('./node_modules/' + name);

const bigeasy = {
    amalgamate: local('amalgamate'),
    ascension: local('ascension'),
    avenue: local('avenue'),
    bTree: local('b-tree'),
    constrain: local('constrain'),
    designate: local('designate'),
    dilute: local('dilute'),
    eject: local('eject'),
    extant: local('extant'),
    fracture: local('fracture'),
    hashFnv: local('hash.fnv'),
    homogenize: local('homogenize'),
    interrupt: local('interrupt'),
    journalist: local('journalist'),
    keyify: local('keyify'),
    magazine: local('magazine'),
    memento: local('memento'),
    mvcc: local('mvcc'),
    operation: local('operation'),
    perhaps: local('perhaps'),
    reciprocate: local('reciprocate'),
    rescue: local('rescue'),
    riffle: local('riffle'),
    satiate: local('satiate'),
    semblance: local('semblance'),
    sequester: local('sequester'),
    skip: local('skip'),
    splice: local('splice'),
    transcript: local('transcript'),
    turnstile: local('turnstile'),
    twiddle: local('twiddle'),
    verbatim: local('verbatim'),
    vivifyer: local('vivifyer'),
    whittle: local('whittle'),
    writeahead: local('writeahead'),

    // Destructible and its former private building blocks are public here.
    Destructible,
    destructible: Destructible,
    List,
    nop: local('nop'),
    sprintfJs: local('sprintf-js'),
    stacktraceParser: local('stacktrace-parser'),
    location: local('interrupt/location'),
    identifier: local('interrupt/identifier.json')
};

module.exports = Object.freeze(bigeasy);
