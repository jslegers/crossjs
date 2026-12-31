const ascension = require('../ascension/ascension.js')
const whittle = require('../whittle/whittle.js')

module.exports = whittle(ascension([ Number, Number ]), file => file.split('.'))
