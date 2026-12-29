// GENERATED from src/util/errors.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Base class for structured CrossJS utility errors with stable codes and native cause support.
 * @publicApi
 * @module util.errors
 * @class CrossJSError
 */
class CrossJSError extends Error {
  static code = 'ERR_CROSSJS';
  constructor(message, options = {}) { super(message, options); this.name = new.target.name; this.code = new.target.code; }
  /** Return a JSON-safe diagnostic record without stack or arbitrary fields. */
  toJSON() { return { name: this.name, code: this.code, message: this.message }; }
}
function defineError(name, code) { const C = { [name]: class extends CrossJSError {} }[name]; C.code = code; return C; }
/**
 * Error for invalid arguments and option values.
 * @publicApi
 * @module util.errors
 * @class InvalidArgumentError
 */
const InvalidArgumentError = defineError('InvalidArgumentError', 'ERR_INVALID_ARGUMENT');
/**
 * Error for an index or value outside supported bounds.
 * @publicApi
 * @module util.errors
 * @class OutOfBoundsError
 */
const OutOfBoundsError = defineError('OutOfBoundsError', 'ERR_OUT_OF_BOUNDS');
/**
 * Error for a missing resource or key.
 * @publicApi
 * @module util.errors
 * @class NotFoundError
 */
const NotFoundError = defineError('NotFoundError', 'ERR_NOT_FOUND');
/**
 * Error for an intentionally unsupported operation.
 * @publicApi
 * @module util.errors
 * @class NotImplementedError
 */
const NotImplementedError = defineError('NotImplementedError', 'ERR_NOT_IMPLEMENTED');
/**
 * Error for malformed or unparseable input.
 * @publicApi
 * @module util.errors
 * @class ParseError
 */
const ParseError = defineError('ParseError', 'ERR_PARSE');
/**
 * Error raised when an operation exceeds its time limit.
 * @publicApi
 * @module util.errors
 * @class TimeoutError
 */
const TimeoutError = defineError('TimeoutError', 'ERR_TIMEOUT');
/**
 * Error raised when an operation is cancelled.
 * @publicApi
 * @module util.errors
 * @class CancelError
 */
const CancelError = defineError('CancelError', 'ERR_CANCELLED');
/**
 * Request failure with optional HTTP status and URL metadata.
 * @publicApi
 * @module util.errors
 * @class RequestError
 */
class RequestError extends CrossJSError {
  static code = 'ERR_REQUEST';
  constructor(message, { status, url, ...options } = {}) { super(message, options); if (status !== undefined) this.status = status; if (url !== undefined) this.url = url; }
}
/**
 * Test whether a value belongs to the CrossJS utility error hierarchy.
 * @publicApi
 * @module util.errors
 * @function isCrossJSError
 * @param {unknown} value
 * @returns {boolean}
 */
function isCrossJSError(value) { return value instanceof CrossJSError; }
/**
 * Assert a condition, throwing a typed error when false.
 * @publicApi
 * @module util.errors
 * @function ensure
 * @param {unknown} condition
 * @param {string} message
 * @param {typeof CrossJSError} [ErrorClass=InvalidArgumentError]
 * @returns {void}
 */
function ensure(condition, message, ErrorClass = InvalidArgumentError) {
  if (typeof ErrorClass !== 'function' || !(ErrorClass.prototype instanceof Error)) throw new TypeError('ErrorClass must be an Error constructor');
  if (!condition) throw new ErrorClass(message);
}
module.exports = { CrossJSError, InvalidArgumentError, OutOfBoundsError, NotFoundError, NotImplementedError, ParseError, TimeoutError, CancelError, RequestError, isCrossJSError, ensure };
})(module, module.exports);

export default module.exports;
export const { CrossJSError, InvalidArgumentError, OutOfBoundsError, NotFoundError, NotImplementedError, ParseError, TimeoutError, CancelError, RequestError, isCrossJSError, ensure } = module.exports;
