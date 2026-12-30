'use strict';
/**
 * Machine-learning math and tensor-layout utilities.
 * @publicApi
 * @module util.ml
 */
const math = require('../ml.cjs');
const tensor = require('../tensor.cjs');
const metrics = require('./metrics.cjs');
module.exports = { ...math, ...tensor, ...metrics };
