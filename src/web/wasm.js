/**
 * @module wasm
 */
/** WebAssembly adapters + expanded WASI preview1-ish context */
export function wasmSupport(target = globalThis) {
  const WA = target.WebAssembly;
  return {
    present: typeof WA === "object",
    compile: !!(WA && WA.compile),
    instantiate: !!(WA && WA.instantiate),
    instantiateStreaming: !!(WA && WA.instantiateStreaming),
    validate: !!(WA && WA.validate),
    softwareInterpreter: false
  };
}

export function getWebAssembly(target = globalThis) {
  if (!target.WebAssembly) throw new Error("WebAssembly unavailable on this engine");
  return target.WebAssembly;
}

export async function compileWasm(bytes, target = globalThis) {
  return getWebAssembly(target).compile(bytes);
}

export async function instantiateWasm(bytes, imports = {}, target = globalThis) {
  return getWebAssembly(target).instantiate(bytes, imports);
}

export async function instantiateStreaming(source, imports = {}, target = globalThis) {
  const WA = getWebAssembly(target);
  if (WA.instantiateStreaming) return WA.instantiateStreaming(source, imports);
  const res = source instanceof Response ? source : await fetch(source);
  const buf = await res.arrayBuffer();
  return WA.instantiate(buf, imports);
}

/**
 * Expanded WASI snapshot preview1 subset (not full Preview1/2).
 * Covers: args, environ, clocks, random, fd read/write for stdout/stderr/stdin buffer, proc_exit.
 */
export function createWasiContext(options = {}) {
  const args = (options.args || ["crossjs"]).map(String);
  const env = options.env || {};
  const envList = Object.entries(env).map(([k, v]) => `${k}=${v}`);
  let memory = null;
  const stdout = [];
  const stderr = [];
  let stdinData = new TextEncoder().encode(options.stdin || "");
  let stdinPos = 0;

  const textOut = (arr) => {
    try {
      return new TextDecoder().decode(Uint8Array.from(arr));
    } catch {
      return "";
    }
  };

  function getMemory() {
    if (!memory) throw new Error("WASI memory not set — call setMemory(instance.exports.memory)");
    return new Uint8Array(memory.buffer);
  }

  function writeIov(iovsPtr, iovsLen, data) {
    const mem = getMemory();
    const view = new DataView(memory.buffer);
    let written = 0;
    let off = 0;
    for (let i = 0; i < iovsLen && off < data.length; i++) {
      const ptr = view.getUint32(iovsPtr + i * 8, true);
      const len = view.getUint32(iovsPtr + i * 8 + 4, true);
      const n = Math.min(len, data.length - off);
      mem.set(data.subarray(off, off + n), ptr);
      off += n;
      written += n;
    }
    return written;
  }

  function readIov(iovsPtr, iovsLen) {
    const mem = getMemory();
    const view = new DataView(memory.buffer);
    const chunks = [];
    for (let i = 0; i < iovsLen; i++) {
      const ptr = view.getUint32(iovsPtr + i * 8, true);
      const len = view.getUint32(iovsPtr + i * 8 + 4, true);
      chunks.push(mem.slice(ptr, ptr + len));
    }
    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total);
    let o = 0;
    for (const c of chunks) {
      out.set(c, o);
      o += c.length;
    }
    return out;
  }

  const exports = {
    args_sizes_get(argcPtr, bufSizePtr) {
      const view = new DataView(memory.buffer);
      view.setUint32(argcPtr, args.length, true);
      view.setUint32(bufSizePtr, args.reduce((a, s) => a + s.length + 1, 0), true);
      return 0;
    },
    args_get(argvPtr, bufPtr) {
      const mem = getMemory();
      const view = new DataView(memory.buffer);
      let buf = bufPtr;
      for (let i = 0; i < args.length; i++) {
        view.setUint32(argvPtr + i * 4, buf, true);
        const enc = new TextEncoder().encode(args[i] + "\0");
        mem.set(enc, buf);
        buf += enc.length;
      }
      return 0;
    },
    environ_sizes_get(countPtr, bufSizePtr) {
      const view = new DataView(memory.buffer);
      view.setUint32(countPtr, envList.length, true);
      view.setUint32(bufSizePtr, envList.reduce((a, s) => a + s.length + 1, 0), true);
      return 0;
    },
    environ_get(environPtr, bufPtr) {
      const mem = getMemory();
      const view = new DataView(memory.buffer);
      let buf = bufPtr;
      for (let i = 0; i < envList.length; i++) {
        view.setUint32(environPtr + i * 4, buf, true);
        const enc = new TextEncoder().encode(envList[i] + "\0");
        mem.set(enc, buf);
        buf += enc.length;
      }
      return 0;
    },
    clock_time_get(id, precision, resultPtr) {
      const view = new DataView(memory.buffer);
      const ns = BigInt(Date.now()) * 1000000n;
      view.setBigUint64(resultPtr, ns, true);
      return 0;
    },
    clock_res_get(id, resultPtr) {
      const view = new DataView(memory.buffer);
      view.setBigUint64(resultPtr, 1000000n, true);
      return 0;
    },
    random_get(bufPtr, bufLen) {
      const mem = getMemory();
      if (typeof crypto !== "undefined" && crypto.getRandomValues) {
        crypto.getRandomValues(mem.subarray(bufPtr, bufPtr + bufLen));
      } else {
        for (let i = 0; i < bufLen; i++) mem[bufPtr + i] = (Math.random() * 256) | 0;
      }
      return 0;
    },
    fd_write(fd, iovsPtr, iovsLen, nwrittenPtr) {
      const data = readIov(iovsPtr, iovsLen);
      if (fd === 1) for (const b of data) stdout.push(b);
      else if (fd === 2) for (const b of data) stderr.push(b);
      const view = new DataView(memory.buffer);
      view.setUint32(nwrittenPtr, data.length, true);
      return 0;
    },
    fd_read(fd, iovsPtr, iovsLen, nreadPtr) {
      const view = new DataView(memory.buffer);
      if (fd !== 0) {
        view.setUint32(nreadPtr, 0, true);
        return 0;
      }
      const need = readIov(iovsPtr, iovsLen).length; // size from iov
      // rewrite properly
      const mem = getMemory();
      let total = 0;
      for (let i = 0; i < iovsLen; i++) {
        const ptr = view.getUint32(iovsPtr + i * 8, true);
        const len = view.getUint32(iovsPtr + i * 8 + 4, true);
        const n = Math.min(len, stdinData.length - stdinPos);
        if (n > 0) {
          mem.set(stdinData.subarray(stdinPos, stdinPos + n), ptr);
          stdinPos += n;
          total += n;
        }
      }
      view.setUint32(nreadPtr, total, true);
      return 0;
    },
    fd_close() {
      return 0;
    },
    fd_fdstat_get() {
      return 0;
    },
    fd_prestat_get() {
      return 8; // badf
    },
    fd_prestat_dir_name() {
      return 8;
    },
    path_open() {
      return 8;
    },
    proc_exit(code) {
      const err = new Error("WASI proc_exit");
      err.exitCode = code;
      throw err;
    },
    sched_yield() {
      return 0;
    },
    poll_oneoff() {
      return 0;
    }
  };

  return {
    exports,
    setMemory(mem) {
      memory = mem;
    },
    get stdout() {
      return textOut(stdout);
    },
    get stderr() {
      return textOut(stderr);
    },
    stdoutBytes: () => Uint8Array.from(stdout),
    stderrBytes: () => Uint8Array.from(stderr)
  };
}
