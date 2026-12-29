import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const supported = Number(process.versions.node.split('.')[0]) >= 22;

function makeController() {
  const calls = [];
  return {
    calls,
    paused: false,
    aborted: false,
    reason: null,
    rawHeaders: [],
    rawTrailers: [],
    pause() { this.paused = true; calls.push('pause'); },
    resume() { this.paused = false; calls.push('resume'); },
    abort(reason) { this.aborted = true; this.reason = reason; calls.push('abort'); }
  };
}

test('RetryHandler controller proxy follows the active attempt and forwards state', { skip: !supported }, () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const handler = new RetryHandler({ method: 'GET' }, { dispatch() {}, handler: {} });
  const first = makeController();
  handler.onRequestStart(first, {});
  handler.controllerProxy.pause();
  assert.equal(first.paused, true);

  const second = makeController();
  handler.onRequestStart(second, {});
  assert.equal(second.paused, true);
  handler.controllerProxy.resume();
  assert.equal(second.paused, false);

  handler.controllerProxy.rawHeaders = ['x-test', 'one'];
  handler.controllerProxy.rawTrailers = ['x-end', 'yes'];
  assert.deepEqual(second.rawHeaders, ['x-test', 'one']);
  assert.deepEqual(second.rawTrailers, ['x-end', 'yes']);
  assert.equal(handler.controllerProxy.paused, false);
  assert.equal(handler.controllerProxy.aborted, false);
  assert.equal(handler.controllerProxy.reason, null);
});

test('RetryHandler retries a retryable transport error through a fresh dispatch', { skip: !supported }, () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const attempts = [];
  const delivered = [];
  const handler = new RetryHandler({
    method: 'GET',
    origin: 'https://retry.test',
    path: '/',
    headers: {},
    retryOptions: {
      retry(_error, _context, callback) { callback(null); }
    }
  }, {
    dispatch(opts, retryHandler) { attempts.push({ opts, retryHandler }); },
    handler: {
      onResponseError(_controller, error) { delivered.push(error); }
    }
  });

  handler.onRequestStart(makeController(), {});
  handler.onResponseError(makeController(), Object.assign(new Error('socket reset'), { code: 'ECONNRESET' }));

  assert.equal(attempts.length, 1);
  assert.equal(attempts[0].retryHandler, handler);
  assert.equal(handler.retryCount, 1);
  assert.equal(delivered.length, 0);
});

test('RetryHandler propagates a retry-policy rejection without dispatching again', { skip: !supported }, () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const failure = new Error('policy rejected retry');
  const delivered = [];
  let dispatches = 0;
  const handler = new RetryHandler({
    method: 'GET',
    retryOptions: {
      retry(_error, _context, callback) { callback(failure); }
    }
  }, {
    dispatch() { dispatches++; },
    handler: {
      onResponseError(_controller, error) { delivered.push(error); }
    }
  });

  handler.onRequestStart(makeController(), {});
  handler.onResponseError(makeController(), new Error('temporary'));
  assert.equal(dispatches, 0);
  assert.deepEqual(delivered, [failure]);
});

test('default retry policy normalizes malformed errors and rejects disallowed retries', { skip: !supported }, () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const { kRetryHandlerDefaultRetry } = require('../../modules/web/src/vendor/undici/lib/core/symbols.js');
  const retry = RetryHandler[kRetryHandlerDefaultRetry];
  const retryOptions = {
    maxRetries: 2,
    minTimeout: 1,
    maxTimeout: 10,
    timeoutFactor: 2,
    statusCodes: [500, 503],
    errorCodes: ['ECONNRESET'],
    methods: ['GET'],
    retryAfter: false
  };
  const context = (method = 'GET', counter = 0) => ({
    state: { counter },
    opts: { method, retryOptions }
  });

  let malformed;
  retry(null, context(), error => { malformed = error; });
  assert.equal(malformed.name, 'AbortError');

  const unsupported = Object.assign(new Error('unsupported'), { code: 'EOTHER' });
  let unsupportedResult;
  retry(unsupported, context(), error => { unsupportedResult = error; });
  assert.equal(unsupportedResult, unsupported);

  const methodError = Object.assign(new Error('method'), { code: 'ECONNRESET' });
  let methodResult;
  retry(methodError, context('POST'), error => { methodResult = error; });
  assert.equal(methodResult, methodError);

  const exhausted = Object.assign(new Error('exhausted'), { code: 'ECONNRESET' });
  let exhaustedResult;
  retry(exhausted, context('GET', 3), error => { exhaustedResult = error; });
  assert.equal(exhaustedResult, exhausted);
});

test('Fetch rejects invalid requests and honors an already-aborted signal without network access', { skip: !supported }, async () => {
  const undici = require('../../modules/web/src/vendor/undici/index.js');
  await assert.rejects(undici.fetch('not a valid URL'), TypeError);
  await assert.rejects(
    undici.fetch('https://fetch-coverage.test/', { method: 'GET', body: 'not allowed' }),
    TypeError
  );

  const controller = new AbortController();
  const reason = new Error('aborted before dispatch');
  controller.abort(reason);
  await assert.rejects(
    undici.fetch('https://fetch-coverage.test/', { signal: controller.signal }),
    error => error === reason || error.cause === reason
  );
});

test('default retry policy covers status filtering and immediate Retry-After retries', { skip: !supported }, async () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const { kRetryHandlerDefaultRetry } = require('../../modules/web/src/vendor/undici/lib/core/symbols.js');
  const retry = RetryHandler[kRetryHandlerDefaultRetry];
  const retryOptions = {
    maxRetries: 2,
    minTimeout: 1,
    maxTimeout: 5,
    timeoutFactor: 2,
    statusCodes: [429, 500, 503],
    errorCodes: ['ECONNRESET'],
    methods: ['GET'],
    retryAfter: true
  };
  const context = (_statusCode, counter = 0) => ({
    state: { counter },
    opts: { method: 'GET', retryOptions }
  });

  const disallowedStatus = Object.assign(new Error('not retryable'), { statusCode: 404 });
  let rejected;
  retry(disallowedStatus, context(404), error => { rejected = error; });
  assert.equal(rejected, disallowedStatus);

  const retryableUndiciError = Object.assign(new Error('retry marker'), { code: 'UND_ERR_REQ_RETRY' });
  let retried;
  const timer = retry(retryableUndiciError, context(null), error => { retried = error; });
  assert.ok(timer);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(retried, null);

  const retryAfterZero = Object.assign(new Error('rate limited'), {
    statusCode: 429,
    headers: { 'retry-after': '0' }
  });
  let immediate;
  const immediateTimer = retry(retryAfterZero, context(429), error => { immediate = error; });
  assert.ok(immediateTimer);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(immediate, null);
});

test('default retry policy bounds numeric and date Retry-After delays', { skip: !supported }, async () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const { kRetryHandlerDefaultRetry } = require('../../modules/web/src/vendor/undici/lib/core/symbols.js');
  const retry = RetryHandler[kRetryHandlerDefaultRetry];
  const retryOptions = {
    maxRetries: 2,
    minTimeout: 1,
    maxTimeout: 2,
    timeoutFactor: 2,
    statusCodes: [429, 503],
    errorCodes: ['ECONNRESET'],
    methods: ['GET'],
    retryAfter: true
  };
  const context = { state: { counter: 1 }, opts: { method: 'GET', retryOptions } };

  for (const retryAfter of ['1', new Date(Date.now() + 10000).toUTCString()]) {
    const error = Object.assign(new Error('retry later'), {
      statusCode: 503,
      headers: { 'retry-after': retryAfter }
    });
    let result;
    const started = Date.now();
    const timer = retry(error, context, value => { result = value; });
    assert.ok(timer);
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(result, null);
    assert.ok(Date.now() - started < 100);
  }
});



test('default retry policy normalizes falsy errors and ignores disabled or invalid Retry-After values', { skip: !supported }, async () => {
  const RetryHandler = require('../../modules/web/src/vendor/undici/lib/handler/retry-handler.js');
  const { kRetryHandlerDefaultRetry } = require('../../modules/web/src/vendor/undici/lib/core/symbols.js');
  const retry = RetryHandler[kRetryHandlerDefaultRetry];

  for (const malformed of [undefined, null, false, 0, '']) {
    let result;
    retry(malformed, {
      state: { counter: 0 },
      opts: {
        method: 'GET',
        retryOptions: {
          maxRetries: 1,
          minTimeout: 1,
          maxTimeout: 2,
          timeoutFactor: 2,
          statusCodes: [503],
          errorCodes: ['ECONNRESET'],
          methods: ['GET'],
          retryAfter: true
        }
      }
    }, error => { result = error; });
    assert.equal(result.name, 'AbortError');
  }

  const retryOptions = {
    maxRetries: 2,
    minTimeout: 1,
    maxTimeout: 4,
    timeoutFactor: 2,
    statusCodes: [503],
    errorCodes: ['ECONNRESET'],
    methods: ['GET'],
    retryAfter: false
  };
  for (const headers of [
    { 'retry-after': '100' },
    { 'retry-after': 'not-a-date' }
  ]) {
    let result;
    const timer = retry(
      Object.assign(new Error('retry later'), { statusCode: 503, headers }),
      { state: { counter: 1 }, opts: { method: 'GET', retryOptions } },
      error => { result = error; }
    );
    assert.ok(timer);
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(result, null);
  }
});
