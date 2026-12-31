import test from 'node:test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import assert from 'node:assert/strict';
import punycode from '../../src/node/punycode.mjs';
import browserPunycode from '../../src/node/punycode-browser.mjs';
import * as browserUrl from '../../src/node/url-browser.mjs';
const cjsPunycode = require('../../src/node/punycode.cjs');
const browserCjsPunycode = require('../../src/node/punycode-browser.cjs');
const browserCjsUrl = require('../../src/node/url-browser.cjs');

test('Punycode RFC 3492 vectors and UCS-2 behavior', () => {
  assert.equal(punycode.encode('mañana'), 'maana-pta');
  assert.equal(punycode.decode('maana-pta'), 'mañana');
  assert.equal(punycode.toASCII('mañana.com'), 'xn--maana-pta.com');
  assert.equal(punycode.toUnicode('xn--maana-pta.com'), 'mañana.com');
  assert.deepEqual(punycode.ucs2.decode('A😀'), [65, 0x1F600]);
  assert.equal(punycode.ucs2.encode([65, 0x1F600]), 'A😀');
  assert.equal(punycode.encode('☃-⌘'), '--dqo34k');
});

test('Node and browser compatibility entry points share the internal implementation', () => {
  for (const api of [punycode, browserPunycode]) {
    assert.equal(api.toASCII('bücher.example'), 'xn--bcher-kva.example');
    assert.equal(api.toUnicode('xn--bcher-kva.example'), 'bücher.example');
  }
  assert.equal(browserUrl.domainToASCII('bücher.example'), 'xn--bcher-kva.example');
  assert.equal(browserUrl.domainToUnicode('xn--bcher-kva.example'), 'bücher.example');
  assert.equal(browserUrl.domainToASCII('not a valid domain'), '');
  for (const api of [cjsPunycode, browserCjsPunycode]) {
    assert.equal(api.decode('maana-pta'), 'mañana');
    assert.equal(api.toASCII('bücher.example'), 'xn--bcher-kva.example');
  }
  assert.equal(browserCjsUrl.domainToASCII('bücher.example'), 'xn--bcher-kva.example');
  assert.equal(browserCjsUrl.domainToUnicode('xn--bcher-kva.example'), 'bücher.example');
});
