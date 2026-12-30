'use strict';
/**
 * Node-style filesystem adapter for a VirtualFS instance.
 *
 * The adapter deliberately exposes only operations supported by its backend.
 * Async methods accept callbacks or return promises; descriptor-capable backends
 * support bounded, incremental read/write streams with byte accounting and auto-close.
 * Minimal backends retain a chunked snapshot-read and buffered-write fallback.
 * @module node.fs
 * @publicApi
 */
const stream = require('./stream-browser.cjs');

const SYNC_METHODS = [
  'accessSync', 'appendFileSync', 'chmodSync', 'chownSync', 'closeSync',
  'copyFileSync', 'existsSync', 'fchmodSync', 'fchownSync', 'fdatasyncSync',
  'fstatSync', 'fsyncSync', 'ftruncateSync', 'futimesSync', 'lstatSync',
  'mkdirSync', 'mkdtempSync', 'openSync', 'opendirSync', 'readFileSync',
  'readlinkSync', 'readdirSync', 'realpathSync', 'renameSync', 'rmSync',
  'rmdirSync', 'statSync', 'statfsSync', 'symlinkSync', 'truncateSync',
  'unlinkSync', 'utimesSync', 'writeFileSync', 'readSync', 'writeSync'
];
const ASYNC_METHODS = [
  'access', 'appendFile', 'chmod', 'chown', 'close', 'copyFile', 'lstat',
  'mkdir', 'mkdtemp', 'open', 'opendir', 'readFile', 'readlink', 'readdir',
  'realpath', 'rename', 'rm', 'rmdir', 'stat', 'statfs', 'symlink',
  'truncate', 'unlink', 'utimes', 'writeFile'
];

function encodingOf(options) {
  if (typeof options === 'string') return options === 'buffer' ? null : options;
  return options && options.encoding != null && options.encoding !== 'buffer' ? options.encoding : null;
}
function encodeString(value, encoding) {
  const name = String(encoding || 'utf8').toLowerCase().replace(/[-_]/g, '');
  if (name === 'utf8' || name === 'utf') return new TextEncoder().encode(value);
  if (name === 'ascii' || name === 'latin1' || name === 'binary') {
    const out = new Uint8Array(value.length);
    for (let i = 0; i < value.length; i++) out[i] = value.charCodeAt(i) & (name === 'ascii' ? 0x7f : 0xff);
    return out;
  }
  throw Object.assign(new TypeError('Unsupported VirtualFS string encoding: ' + encoding), { code: 'ERR_INVALID_ARG_VALUE' });
}
function decodeBytes(bytes, encoding) {
  const name = String(encoding || 'utf8').toLowerCase().replace(/[-_]/g, '');
  if (name === 'ascii' || name === 'latin1' || name === 'binary') {
    let output = '';
    for (let i = 0; i < bytes.length; i++) output += String.fromCharCode(bytes[i] & (name === 'ascii' ? 0x7f : 0xff));
    return output;
  }
  if (name === 'utf8' || name === 'utf') return new TextDecoder('utf-8').decode(bytes);
  if (name === 'utf16le' || name === 'ucs2') return new TextDecoder('utf-16le').decode(bytes);
  return new TextDecoder(encoding).decode(bytes);
}
function asBytes(chunk, encoding) {
  if (typeof chunk === 'string') return encodeString(chunk, encoding);
  if (chunk instanceof Uint8Array) return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  if (chunk instanceof ArrayBuffer) return new Uint8Array(chunk);
  if (ArrayBuffer.isView(chunk)) return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  throw new TypeError('Chunk must be a string, ArrayBuffer or ArrayBuffer view');
}
function createFsAdapter(vfs) {
  if (!vfs) throw new TypeError('A VirtualFS instance is required');
  const api = { constants: { COPYFILE_EXCL: 1, F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1 } };
  for (const name of SYNC_METHODS) {
    if (typeof vfs[name] === 'function') api[name] = vfs[name].bind(vfs);
  }

  if (api.readFileSync) {
    const read = api.readFileSync;
    api.readFileSync = (path, options) => {
      const encoding = encodingOf(options);
      if (!encoding) return read(path);
      const bytes = read(path);
      return typeof bytes === 'string' ? bytes : decodeBytes(bytes, encoding);
    };
  }
  if (api.writeFileSync) {
    const write = api.writeFileSync;
    api.writeFileSync = (path, data, options) => write(path,
      typeof data === 'string' ? encodeString(data, encodingOf(options)) : data);
  }
  if (api.appendFileSync) {
    const append = api.appendFileSync;
    api.appendFileSync = (path, data, options) => append(path,
      typeof data === 'string' ? encodeString(data, encodingOf(options)) : data);
  }

  for (const name of ASYNC_METHODS) {
    const syncName = name + 'Sync';
    if (typeof api[syncName] !== 'function') continue;
    api[name] = (...args) => {
      const callback = typeof args[args.length - 1] === 'function' ? args.pop() : null;
      const promise = Promise.resolve().then(() => api[syncName](...args));
      if (!callback) return promise;
      promise.then(
        value => queueMicrotask(() => callback(null, value)),
        error => queueMicrotask(() => callback(error))
      );
      return undefined;
    };
  }
  if (api.existsSync) {
    api.exists = (path, callback) => {
      const result = api.existsSync(path);
      if (typeof callback === 'function') queueMicrotask(() => callback(result));
      return typeof callback === 'function' ? undefined : result;
    };
  }
  api.promises = Object.create(null);
  for (const name of ASYNC_METHODS) {
    if (typeof api[name] === 'function') api.promises[name] = (...args) => api[name](...args);
  }

  api.createReadStream = (path, options = {}) => {
    const highWaterMark = Math.max(1, Number(options.highWaterMark) || 64 * 1024);
    const start = options.start === undefined ? 0 : Number(options.start);
    const end = options.end === undefined ? Infinity : Number(options.end);
    if (!Number.isSafeInteger(start) || start < 0 || !(end === Infinity || (Number.isSafeInteger(end) && end >= start))) {
      throw Object.assign(new RangeError('Invalid read stream start/end range'), { code: 'ERR_OUT_OF_RANGE' });
    }
    const readable = new stream.Readable(options);
    readable.path = path;
    readable.bytesRead = 0;
    let fd = null;
    let closed = false;
    let snapshot = null;
    const closeFd = () => {
      if (closed) return;
      closed = true;
      if (fd !== null && options.autoClose !== false && api.closeSync) {
        try { api.closeSync(fd); } catch (_) {}
      }
    };
    async function* chunks() {
      try {
        if (options.fd !== undefined && options.fd !== null) fd = options.fd;
        else if (api.openSync && api.readSync && api.closeSync) fd = api.openSync(path, 'r');
        else snapshot = asBytes(api.readFileSync(path));
        let position = start;
        while (position <= end) {
          const length = Math.min(highWaterMark, end - position + 1);
          let chunk;
          if (fd !== null && api.readSync) {
            const buffer = new Uint8Array(length);
            const count = api.readSync(fd, buffer, 0, length, position);
            if (!count) break;
            chunk = buffer.slice(0, count);
          } else {
            if (position >= snapshot.length) break;
            chunk = snapshot.slice(position, Math.min(snapshot.length, position + length));
            if (!chunk.length) break;
          }
          position += chunk.length;
          readable.bytesRead += chunk.length;
          yield chunk;
        }
      } finally {
        closeFd();
      }
    }
    const iterator = chunks()[Symbol.asyncIterator]();
    readable._read = function () {
      iterator.next().then(result => {
        if (result.done) readable.push(null);
        else readable.push(result.value);
      }, error => readable.destroy(error));
    };
    readable.once('end', () => {
      closeFd();
      if (options.autoClose !== false) readable.destroy();
    });
    readable.once('close', closeFd);
    return readable;
  };

  api.createWriteStream = (path, options = {}) => {
    const writable = new stream.Writable(options);
    writable.path = path;
    writable.bytesWritten = 0;
    let fd = options.fd === undefined ? null : options.fd;
    let position = options.start === undefined ? 0 : Number(options.start);
    let closed = false;
    const bufferedChunks = [];
    const descriptorMode = typeof api.openSync === 'function' && typeof api.writeSync === 'function' && typeof api.closeSync === 'function';
    const flags = options.flags || 'w';
    if (!Number.isSafeInteger(position) || position < 0) throw Object.assign(new RangeError('Invalid write stream start'), { code: 'ERR_OUT_OF_RANGE' });
    if (position && (flags === 'a' || flags === 'a+')) throw Object.assign(new TypeError('The start option is not supported with append flags'), { code: 'ERR_INVALID_ARG_VALUE' });
    const open = () => {
      if (fd === null && descriptorMode) fd = api.openSync(path, flags, options.mode);
    };
    const closeFd = () => {
      if (closed) return;
      closed = true;
      if (fd !== null && options.autoClose !== false && api.closeSync) {
        try { api.closeSync(fd); } catch (error) { if (!writable.destroyed) writable.destroy(error); }
      }
    };
    writable._write = (chunk, encoding, callback) => {
      try {
        const bytes = asBytes(chunk, encoding);
        if (!descriptorMode) {
          bufferedChunks.push(bytes.slice());
          writable.bytesWritten += bytes.length;
          callback();
          return;
        }
        open();
        let offset = 0;
        while (offset < bytes.length) {
          const count = api.writeSync(fd, bytes, offset, bytes.length - offset,
            flags === 'a' || flags === 'a+' ? null : position);
          if (!Number.isInteger(count) || count <= 0) throw Object.assign(new Error('VirtualFS write made no progress'), { code: 'EIO' });
          offset += count;
          if (flags !== 'a' && flags !== 'a+') position += count;
          writable.bytesWritten += count;
        }
        callback();
      } catch (error) { callback(error); }
    };
    writable._final = callback => {
      try {
        if (!descriptorMode) {
          const total = bufferedChunks.reduce((sum, item) => sum + item.length, 0);
          const output = new Uint8Array(total);
          let offset = 0;
          for (const item of bufferedChunks) { output.set(item, offset); offset += item.length; }
          if (flags === 'a' || flags === 'a+') api.appendFileSync(path, output);
          else api.writeFileSync(path, output);
        } else open();
        callback();
      } catch (error) { callback(error); }
    };
    writable.once('finish', closeFd);
    writable.once('close', closeFd);
    return writable;
  };

  api.watch = (path, options, listener) => {
    if (!api.watch || typeof vfs.watch !== 'function') throw Object.assign(new Error('watch is not supported by this VirtualFS'), { code: 'ENOTSUP' });
    return vfs.watch(path, options, listener);
  };
  api.watchFile = () => { throw Object.assign(new Error('watchFile is not supported by VirtualFS'), { code: 'ENOTSUP' }); };
  api.unwatchFile = () => {};
  return api;
}

module.exports = { createFsAdapter };
