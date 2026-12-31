const fnv = require('../hash.fnv/fnv.js')
const crypto = require('crypto')

module.exports = function (buffer, offset, length) {
    return fnv(0, buffer, offset, length)
}
