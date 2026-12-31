'use strict';
/**
 * Machine-learning math and tensor-layout utilities.
 * @publicApi
 * @module util.ml
 */
const math = require('../ml.cjs');
const tensor = require('./transformers/tensor.cjs');
const metrics = require('./metrics.cjs');
const runtimeTensor = require('./tensor.cjs');
module.exports = { ...math, ...tensor, ...metrics, ...runtimeTensor };
