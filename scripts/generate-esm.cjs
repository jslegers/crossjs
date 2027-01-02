'use strict';
// Each .cjs polyfill is the single source; the .mjs next to it is generated.
// node/stream and web/polyfills/fetch still differ between builds and are maintained by hand.
// `--check` fails instead of writing when a generated file is stale.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), from = path.join(root, 'src/es'), to = from;
const stale = [];
function emit(target, out) {
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === out) return;
  if (process.argv.includes('--check')) stale.push(path.relative(root, target));
  else fs.writeFileSync(target, out);
}
for (const file of fs.readdirSync(from).filter(f => f.endsWith('.cjs') && f !== 'core-js.cjs')) {
  const names = Object.keys(require(path.join(from, file)));
  const body = fs.readFileSync(path.join(from, file), 'utf8').replace(/^'use strict';\n/m, '').trimEnd();
  const out = `// GENERATED from src/es/${file} by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
${body}
})(module, module.exports);

export default module.exports;
export const { ${names.join(', ')} } = module.exports;
`;
  const target = path.join(to, file.replace(/\.cjs$/, '.mjs'));
  emit(target, out);
}
// Node and Web modules: [named exports, name under which module.exports itself is exported].
const shared = {
  'node/buffer': [['Buffer', 'SlowBuffer', 'constants', 'INSPECT_MAX_BYTES', 'kMaxLength', 'kStringMaxLength', 'transcode', 'isUtf8', 'isAscii'], 'BufferCompat'], 'node/crypto': [[]], 'node/events': [[], 'EventEmitter'],
  'node/os': [[]], 'node/path': [[]], 'node/os-browser': [['EOL', 'constants', 'arch', 'platform', 'type', 'release', 'hostname', 'homedir', 'tmpdir', 'cpus', 'totalmem', 'freemem', 'uptime', 'loadavg', 'networkInterfaces', 'endianness']], 'node/path-browser': [['sep', 'delimiter', 'normalize', 'resolve', 'join', 'dirname', 'basename', 'extname', 'isAbsolute', 'relative', 'toNamespacedPath', 'parse', 'format', 'posix']], 'node/process': [[]], 'node/process-facade': [[]], 'node/string-decoder': [[]],
  'node/timers': [['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'promises', 'delay']], 'node/util': [['inherits', 'isArray', 'isBuffer', 'isDeepStrictEqual', 'format', 'formatWithOptions', 'inspect', 'deprecate', 'debuglog', 'types', 'promisify', 'callbackify', 'parseArgs', 'MIMEType', 'MIMEParams', 'isBoolean', 'isDate', 'isError', 'isFunction', 'isNull', 'isNullOrUndefined', 'isNumber', 'isObject', 'isPrimitive', 'isRegExp', 'isString', 'isUndefined', 'stripVTControlCharacters']], 'util/bytes': [['toUint8Array', 'concatUint8Arrays', 'encodeBase64', 'decodeBase64']],
  'foundation/dtype': [['NUMERIC_DTYPES', 'DTYPE_INFO', 'getDTypeInfo', 'isNumericDType', 'dtypeForTypedArray', 'inferNumericDType', 'promoteNumericDTypes', 'canCastNumericDType', 'castNumericArray']],
  'foundation/storage': [['NumericStorage', 'NUMERIC_STORAGE_DTYPES', 'NUMERIC_DTYPES', 'DTYPE_INFO', 'getDTypeInfo', 'isNumericDType', 'dtypeForTypedArray', 'inferNumericDType', 'promoteNumericDTypes', 'canCastNumericDType', 'castNumericArray']],
  'foundation/primitives/index': [['UNIT', 'Option', 'Result', 'Variant', 'optionSome', 'optionNone', 'isOption', 'optionMap', 'optionFlatMap', 'optionOrElse', 'resultOk', 'resultErr', 'isResult', 'resultMap', 'resultMapError', 'resultAndThen', 'resultUnwrapOr', 'variant', 'isVariant', 'ByteSpan', 'BitSet', 'Range', 'Slice', 'Interval', 'numericLimits', 'checkedCast', 'checkedAdd', 'checkedSubtract', 'checkedMultiply', 'enumerate', 'zipIterables', 'closeIterator']],
  'util/primitives/index': [['UNIT', 'Option', 'Result', 'Variant', 'optionSome', 'optionNone', 'isOption', 'optionMap', 'optionFlatMap', 'optionOrElse', 'resultOk', 'resultErr', 'isResult', 'resultMap', 'resultMapError', 'resultAndThen', 'resultUnwrapOr', 'variant', 'isVariant', 'ByteSpan', 'BitSet', 'Range', 'Slice', 'Interval', 'numericLimits', 'checkedCast', 'checkedAdd', 'checkedSubtract', 'checkedMultiply', 'enumerate', 'zipIterables', 'closeIterator']], 'util/protobufjs': [['protobufjs']], 'util/crypto': [['resolveCryptoProvider', 'getCryptoProvider', 'getCryptoCapabilities', 'secureRandomBytes', 'createCryptoAdapter', 'createCrypto']], 'util/webgpu': [['getWebGPU', 'webGPUAvailable', 'requestGPUAdapter', 'requestGPUDevice', 'loadDawn', 'createDawnGPU']], 'util/gpu': [['loadGPUJS', 'createGPU', 'createGPUMock', 'gpuMock', 'getGPUCapabilities', 'resolveComputeBackend']], 'util/runtime/crypto': [['createCrypto']],
  'util/io/index': [['encodeText', 'decodeText', 'encodeJSON', 'decodeJSON', 'encodeJSONBytes', 'decodeJSONBytes', 'detectDelimiter', 'parseCSV', 'stringifyCSV', 'streamBytes', 'collectBytes', 'readBytes', 'readText', 'loadJSON', 'loadCSV', 'saveJSON', 'saveCSV', 'writeText', 'writeBytes', 'compressBytes', 'decompressBytes', 'detectCompression', 'createFileAdapter', 'crc32', 'createZip', 'readZip', 'decompressBzip2', 'gltf']], 'util/io/portable': [['encodeText', 'decodeText', 'encodeJSON', 'decodeJSON', 'encodeJSONBytes', 'decodeJSONBytes', 'detectDelimiter', 'parseCSV', 'stringifyCSV', 'streamBytes', 'collectBytes', 'readBytes', 'readText', 'loadJSON', 'loadCSV', 'saveJSON', 'saveCSV', 'writeText', 'writeBytes', 'compressBytes', 'decompressBytes', 'detectCompression', 'createFileAdapter']], 'util/io/zip': [['crc32', 'createZip', 'readZip']], 'util/io/gltf': [['gltf']], 'util/io/bzip2': [['decompressBzip2']],
  'util/errors': [['CrossJSError', 'InvalidArgumentError', 'OutOfBoundsError', 'NotFoundError', 'NotImplementedError', 'ParseError', 'TimeoutError', 'CancelError', 'RequestError', 'isCrossJSError', 'ensure']],
  'util/cache': [['LRUCache']], 'util/optional-import': [['createOptionalLoader']],
  'util/timing': [['deferred', 'debounce', 'throttle', 'withTimeout']],
  'shared/random': [['DEFAULT_ALPHABET', 'customRandom']], 'shared/bytes': [['toUint8Array', 'concatUint8Arrays', 'encodeBase64', 'decodeBase64']], 'shared/collections': [['ArrayList', 'HashMap', 'HashSet', 'Stack', 'TreeMap', 'TreeSet']], 'shared/object': [['get', 'has', 'set', 'pick', 'omit', 'mapValues', 'mapKeys', 'mapEntries', 'invert', 'isPlainObject', 'shallowClone', 'prop', 'matches']], 'util/collections': [['ArrayList', 'HashMap', 'HashSet', 'Stack', 'TreeMap', 'TreeSet']], 'util/traits': [['defineTrait', 'implementTrait', 'isTrait', 'assertTrait']],
  'util/dtype': [['NUMERIC_DTYPES', 'DTYPE_INFO', 'getDTypeInfo', 'isNumericDType', 'dtypeForTypedArray', 'inferNumericDType', 'promoteNumericDTypes', 'canCastNumericDType', 'castNumericArray']],
  'util/storage': [['NumericStorage', 'NUMERIC_STORAGE_DTYPES', 'NUMERIC_DTYPES', 'DTYPE_INFO', 'getDTypeInfo', 'isNumericDType', 'dtypeForTypedArray', 'inferNumericDType', 'promoteNumericDTypes', 'canCastNumericDType', 'castNumericArray']],
  'util/column': [['Column']],
  'util/nd-array': [['NDArray', 'NDARRAY_DTYPES']],
  'util/table': [['Table', 'TableIndex']],
  'util/series': [['Series']],
  'util/quadtree': [['Quadtree']], 'util/rtree': [['RTree']], 'util/packed-rtree': [['PackedRTree']],
  'util/geodesy': [['ELLIPSOIDS', 'CRS', 'createEllipsoid', 'createGeographicCRS', 'createGeocentricCRS', 'geodeticToGeocentric', 'geocentricToGeodetic', 'parseWKT', 'serializeWKT', 'transformCoordinates', 'createProjection', 'createUTMProjection', 'createTransformPipeline', 'transformWithPipeline']],
  'util/array': [['Arrays', 'groupBy', 'zip', 'zipToObject', 'sum', 'mean', 'first', 'last', 'unique', 'compact', 'cluster', 'chunkBy', 'range', 'select', 'move', 'toggle', 'flatten', 'flatMap', 'tail', 'sortBy', 'min', 'max', 'median', 'mode', 'variance', 'standardDeviation', 'normed', 'rescale', 'sequentialFill', 'toArray', 'isArrayLike', 'forEach', 'map', 'filter', 'every', 'some', 'indexOf', 'lastIndexOf', 'contains', 'sortXY', 'uniqueXY', 'closestXY', 'filterXY', 'maxXY', 'covarianceXY', 'numSort', 'arrayAt', 'arrayToReversed', 'arrayToSorted', 'arrayToSpliced', 'arrayWithIndex', 'arrayClassicMethods', 'arrayClassicStaticMethods']],
  'util/function': [['identity', 'noop', 'constant', 'once', 'memoize', 'memoizeLRU', 'curry', 'pipe', 'compose', 'converge', 'tap', 'tryCatch', 'times', 'mapArgs', 'ifElse']],
  'util/object': [['get', 'has', 'set', 'pick', 'omit', 'mapValues', 'mapKeys', 'mapEntries', 'invert', 'isPlainObject', 'shallowClone', 'prop', 'matches']],
  'util/number': [['clamp', 'inRange', 'toFloat', 'toInt', 'round', 'lerp', 'percentage', 'sum', 'average', 'median', 'randomInt']],
  'util/string': [['words', 'capitalize', 'titleCase', 'camelCase', 'pascalCase', 'kebabCase', 'snakeCase', 'truncate', 'pad', 'escapeHtml', 'includes', 'slugify', 'reverse', 'repeat']],
  'util/async': [['promiseProps', 'sleep', 'retry', 'mapLimit', 'flowAsync', 'debounceAsync']],
  'util/when': [['when', 'resolve', 'reject', 'all', 'join', 'map', 'reduce', 'any', 'some', 'settle', 'isPromiseLike', 'defer']],
  'util/date': [['toDate', 'compareAsc', 'isValid', 'isBefore', 'isAfter', 'isSameDay', 'startOfDay', 'endOfDay', 'startOfWeek', 'endOfWeek', 'startOfMonth', 'endOfMonth', 'startOfYear', 'endOfYear', 'addDays', 'addMonths', 'addYears', 'differenceInMilliseconds', 'differenceInSeconds', 'differenceInMinutes', 'differenceInHours', 'differenceInDays', 'differenceInCalendarDays', 'differenceInMonths', 'eachDayOfInterval', 'formatISO', 'parseISO', 'min', 'max']],
  'util/random': [['DEFAULT_ALPHABET', 'secureBytes', 'customRandom', 'customAlphabet', 'nanoid']],
  'util/index': [['CrossJSError', 'InvalidArgumentError', 'OutOfBoundsError', 'NotFoundError', 'NotImplementedError', 'ParseError', 'TimeoutError', 'CancelError', 'RequestError', 'isCrossJSError', 'ensure', 'LRUCache', 'deferred', 'debounce', 'throttle', 'withTimeout', 'groupBy', 'zip', 'zipToObject', 'sum', 'mean', 'first', 'last', 'unique', 'compact', 'cluster', 'chunkBy', 'range', 'select', 'move', 'toggle', 'flatten', 'flatMap', 'tail', 'sortBy', 'min', 'max', 'median', 'mode', 'variance', 'standardDeviation', 'normed', 'rescale', 'sequentialFill', 'toArray', 'isArrayLike', 'forEach', 'filter', 'every', 'indexOf', 'lastIndexOf', 'contains', 'sortXY', 'uniqueXY', 'closestXY', 'filterXY', 'maxXY', 'covarianceXY', 'numSort', 'NDArray', 'NDARRAY_DTYPES', 'Table', 'Series', 'Quadtree', 'RTree', 'PackedRTree', 'identity', 'noop', 'constant', 'once', 'memoize', 'memoizeLRU', 'curry', 'pipe', 'compose', 'converge', 'tap', 'tryCatch', 'times', 'mapArgs', 'ifElse', 'get', 'has', 'set', 'pick', 'omit', 'mapValues', 'mapKeys', 'mapEntries', 'invert', 'isPlainObject', 'shallowClone', 'prop', 'matches', 'clamp', 'inRange', 'toFloat', 'toInt', 'round', 'lerp', 'percentage', 'average', 'randomInt', 'words', 'capitalize', 'titleCase', 'camelCase', 'pascalCase', 'kebabCase', 'snakeCase', 'truncate', 'pad', 'escapeHtml', 'includes', 'slugify', 'reverse', 'repeat', 'promiseProps', 'sleep', 'retry', 'mapLimit', 'flowAsync', 'debounceAsync', 'when', 'resolve', 'reject', 'all', 'join', 'map', 'reduce', 'any', 'some', 'settle', 'isPromiseLike', 'defer', 'toDate', 'compareAsc', 'isValid', 'isBefore', 'isAfter', 'isSameDay', 'startOfDay', 'endOfDay', 'startOfWeek', 'endOfWeek', 'startOfMonth', 'endOfMonth', 'startOfYear', 'endOfYear', 'addDays', 'addMonths', 'addYears', 'differenceInMilliseconds', 'differenceInSeconds', 'differenceInMinutes', 'differenceInHours', 'differenceInDays', 'differenceInCalendarDays', 'differenceInMonths', 'eachDayOfInterval', 'formatISO', 'parseISO', 'DEFAULT_ALPHABET', 'secureBytes', 'customRandom', 'customAlphabet', 'nanoid', 'toUint8Array', 'concatUint8Arrays', 'encodeText', 'decodeText', 'encodeJSON', 'decodeJSON', 'encodeJSONBytes', 'decodeJSONBytes', 'detectDelimiter', 'parseCSV', 'stringifyCSV', 'streamBytes', 'collectBytes', 'readBytes', 'readText', 'loadJSON', 'loadCSV', 'saveJSON', 'saveCSV', 'writeText', 'writeBytes', 'compressBytes', 'decompressBytes', 'detectCompression', 'createFileAdapter', 'ArrayList', 'HashMap', 'HashSet', 'Stack', 'TreeMap', 'TreeSet', 'defineTrait', 'implementTrait', 'isTrait', 'assertTrait', 'Arrays', 'arrayAt', 'arrayToReversed', 'arrayToSorted', 'arrayToSpliced', 'arrayWithIndex', 'arrayClassicMethods', 'arrayClassicStaticMethods', 'resolveCryptoProvider', 'getCryptoProvider', 'getCryptoCapabilities', 'secureRandomBytes', 'createCryptoAdapter', 'createCrypto', 'encodeBase64', 'decodeBase64', 'protobufjs', 'gltf', 'getWebGPU', 'webGPUAvailable', 'requestGPUAdapter', 'requestGPUDevice', 'loadDawn', 'createDawnGPU', 'loadGPUJS', 'createGPU', 'createGPUMock', 'gpuMock']],
  'node/compat/deno-bootstrap': [['register', 'load']], 'node/util-almostnode': [[]], 'node/util-mime': [[]],
  'node/util-parse-args': [[]], 'node/diagnostics-channel': [['channel', 'hasSubscribers', 'subscribe', 'tracingChannel', 'unsubscribe', 'Channel']], 'node/readline': [['Interface', 'createInterface', 'promises']],
  'web/polyfills/abort-controller': [['AbortController', 'AbortSignal', 'detect', 'install']],
  'web/polyfills/blob': [['Blob', 'File', 'available', 'detect', 'install']],
  'web/polyfills/form-data': [['FormData']],
  'web/polyfills/streams': [['ReadableStream', 'TransformStream', 'WritableStream', 'transferArrayBuffer']],
  'web/polyfills/text-encoding': [['TextDecoder', 'TextEncoder', 'detect', 'install']],
  'web/polyfills/url': [['URL', 'URLSearchParams']]
};
for (const [id, [names, self]] of Object.entries(shared)) {
  if (id === 'node/crypto') {
    emit(path.join(root, 'src/node/crypto.mjs'), `// GENERATED from src/node/crypto.cjs by scripts/generate-esm.cjs. Do not edit.
export * from 'node:crypto';
import * as nativeCrypto from 'node:crypto';
export default nativeCrypto;
`);
    continue;
  }
  if (id === 'node/os') {
    emit(path.join(root, 'src/node/os.mjs'), `// GENERATED from src/node/os.cjs by scripts/generate-esm.cjs. Do not edit.
export * from '../env/node/os.mjs';
import nativeModule from '../env/node/os.mjs';
export default nativeModule;
`);
    continue;
  }
  if (id === 'node/path') {
    emit(path.join(root, 'src/node/path.mjs'), `// GENERATED from src/node/path.cjs by scripts/generate-esm.cjs. Do not edit.
export * from '../env/node/path.mjs';
import nativeModule from '../env/node/path.mjs';
export default nativeModule;
`);
    continue;
  }
  // The CommonJS utility aggregate is now a lazy Proxy. Keep the existing ESM
  // aggregate as a generated, synchronous named-export compatibility surface;
  // the additive src/util/lazy.mjs entry provides true asynchronous ESM loading.
  if (id === 'util/index') continue;
  const source = `src/${id}.cjs`, imports = new Map();
  // Sibling require() calls become static imports.
  const body = fs.readFileSync(path.join(root, source), 'utf8').replace(/^'use strict';\n/m, '')
    .replace(/typeof\s+require\s*===\s*['"]function['"]/g, 'true')
    .replace(/require\('node:crypto'\)/g, () => { imports.set('node:crypto', '__node_crypto'); return '__node_crypto'; })
    .replace(/require\('((?:\.\.\/|\.\/)[\w./-]+)\.cjs'\)/g, (_, dep) => {
      const local = '__' + dep.replace(/[./-]/g, '_');
      imports.set(dep, local);
      return local;
    }).trimEnd();
  if (/\brequire\(/.test(body)) throw new Error(`${source}: only sibling require() calls can be generated`);
  const head = [...imports].map(([dep, local]) => {
    const namespaceImport = dep.startsWith('node:') || (id === 'util/io/gltf' && dep === './gltf/index');
    const specifier = dep.startsWith('node:') ? dep : `${dep}.mjs`;
    return namespaceImport ? `import * as ${local} from '${specifier}';\n` : `import ${local} from '${specifier}';\n`;
  }).join('');
  const alias = self ? `export const ${self} = module.exports;
` : '';
  const named = names.length ? `export const { ${names.join(', ')} } = module.exports;
` : '';
  emit(path.join(root, 'src', id + '.mjs'), `// GENERATED from ${source} by scripts/generate-esm.cjs. Do not edit.
${head}const module = { exports: {} };
(function (module, exports) {
${body}
})(module, module.exports);

export default module.exports;
${alias}${named}`);
}
if (stale.length) { console.error('Stale generated files (run npm run generate): ' + stale.join(', ')); process.exit(1); }
