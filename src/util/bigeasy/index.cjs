'use strict';

/**
 * Public Node.js namespace for the Alan Gutierrez (bigeasy) utility modules
 * vendored by CrossJS, plus the licensed helpers used by Destructible.
 *
 * The package subpath is intentionally Node-only. It exposes the original
 * module APIs without requiring consumers to install their npm dependencies.
 *
 * @publicApi
 * @module util.bigeasy
 * @example
 * const { Destructible, keyify } = require('crossjs/util/bigeasy');
 * const key = keyify.stringify({ b: 2, a: 1 });
 * const lifecycle = new Destructible('worker');
 * lifecycle.destruct(() => console.log('stopped'));
 * lifecycle.destroy();
 * await lifecycle.promise;
 */
const Destructible = require('./destructible/destructible.cjs');
const List = require('./destructible/list.cjs');

const bigeasy = {
    amalgamate: require('../../../vendor/node_modules/amalgamate'),
    ascension: require('../../../vendor/node_modules/ascension'),
    avenue: require('../../../vendor/node_modules/avenue'),
    bTree: require('../../../vendor/node_modules/b-tree'),
    constrain: require('../../../vendor/node_modules/constrain'),
    designate: require('../../../vendor/node_modules/designate'),
    dilute: require('../../../vendor/node_modules/dilute'),
    eject: require('../../../vendor/node_modules/eject'),
    extant: require('../../../vendor/node_modules/extant'),
    fracture: require('../../../vendor/node_modules/fracture'),
    hashFnv: require('../../../vendor/node_modules/hash.fnv'),
    homogenize: require('../../../vendor/node_modules/homogenize'),
    interrupt: require('../../../vendor/node_modules/interrupt'),
    journalist: require('../../../vendor/node_modules/journalist'),
    keyify: require('../../../vendor/node_modules/keyify'),
    magazine: require('../../../vendor/node_modules/magazine'),
    memento: require('../../../vendor/node_modules/memento'),
    mvcc: require('../../../vendor/node_modules/mvcc'),
    operation: require('../../../vendor/node_modules/operation'),
    perhaps: require('../../../vendor/node_modules/perhaps'),
    reciprocate: require('../../../vendor/node_modules/reciprocate'),
    rescue: require('../../../vendor/node_modules/rescue'),
    riffle: require('../../../vendor/node_modules/riffle'),
    satiate: require('../../../vendor/node_modules/satiate'),
    semblance: require('../../../vendor/node_modules/semblance'),
    sequester: require('../../../vendor/node_modules/sequester'),
    skip: require('../../../vendor/node_modules/skip'),
    splice: require('../../../vendor/node_modules/splice'),
    transcript: require('../../../vendor/node_modules/transcript'),
    turnstile: require('../../../vendor/node_modules/turnstile'),
    twiddle: require('../../../vendor/node_modules/twiddle'),
    verbatim: require('../../../vendor/node_modules/verbatim'),
    vivifyer: require('../../../vendor/node_modules/vivifyer'),
    whittle: require('../../../vendor/node_modules/whittle'),
    writeahead: require('../../../vendor/node_modules/writeahead'),

    // Destructible's former private helpers are public, shared modules.
    Destructible,
    destructible: Destructible,
    List,
    nop: require('../../../vendor/node_modules/nop'),
    sprintfJs: require('../../../vendor/node_modules/sprintf-js'),
    stacktraceParser: require('../../../vendor/node_modules/stacktrace-parser'),
    location: require('../../../vendor/node_modules/interrupt/location'),
    identifier: require('../../../vendor/node_modules/interrupt/identifier.json')
};

module.exports = Object.freeze(bigeasy);
