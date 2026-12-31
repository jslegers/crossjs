/**
 * AbortController / AbortSignal polyfill (pure JS).
 * Prefer native; install only when missing.
 */
export function abortSupport(target = globalThis) {
  return {
    AbortController: typeof target.AbortController === "function",
    AbortSignal: typeof target.AbortSignal === "function",
    timeout: typeof target.AbortSignal?.timeout === "function",
    any: typeof target.AbortSignal?.any === "function"
  };
}

function createSignalPolyfill() {
  const listeners = new Set();
  let aborted = false;
  let reason;

  const signal = {
    get aborted() {
      return aborted;
    },
    get reason() {
      return reason;
    },
    throwIfAborted() {
      if (aborted) throw reason !== undefined ? reason : new DOMExceptionCompat("Aborted", "AbortError");
    },
    addEventListener(type, fn) {
      if (type === "abort" && typeof fn === "function") listeners.add(fn);
    },
    removeEventListener(type, fn) {
      if (type === "abort") listeners.delete(fn);
    },
    dispatchEvent(ev) {
      if (ev?.type === "abort") {
        for (const fn of [...listeners]) {
          try {
            fn.call(signal, ev);
          } catch {
            /* ignore listener errors */
          }
        }
        return true;
      }
      return false;
    },
    onabort: null
  };

  return {
    signal,
    abort(r) {
      if (aborted) return;
      aborted = true;
      reason = r !== undefined ? r : new DOMExceptionCompat("Aborted", "AbortError");
      const ev = { type: "abort", target: signal };
      if (typeof signal.onabort === "function") {
        try {
          signal.onabort(ev);
        } catch {
          /* ignore */
        }
      }
      signal.dispatchEvent(ev);
    }
  };
}

function DOMExceptionCompat(message, name) {
  const e = new Error(message);
  e.name = name || "Error";
  return e;
}

export function createAbortController() {
  const { signal, abort } = createSignalPolyfill();
  return {
    signal,
    abort(reason) {
      abort(reason);
    }
  };
}

/**
 * AbortSignal.timeout(ms) style helper (works with native or polyfill signal).
 */
function createTimeoutSignal(ms) {
  ms = Number(ms);
  if (!Number.isFinite(ms) || ms < 0 || ms > 0x7fffffff) {
    throw new RangeError("AbortSignal.timeout requires a finite non-negative delay");
  }
  const c = createAbortController();
  const id = setTimeout(() => {
    c.abort(new DOMExceptionCompat(`signal timed out after ${ms}ms`, "TimeoutError"));
  }, ms);
  c.signal.addEventListener("abort", () => clearTimeout(id), { once: true });
  if (id && typeof id.unref === "function") id.unref();
  return c.signal;
}

/** AbortSignal.timeout(ms) style helper (works with native or polyfill signal). */
export function abortTimeout(ms, target = globalThis) {
  const nativeTimeout = target.AbortSignal?.timeout;
  if (typeof nativeTimeout === "function" && !nativeTimeout.__crossjsFallback) {
    return nativeTimeout.call(target.AbortSignal, ms);
  }
  return createTimeoutSignal(ms);
}

/**
 * Opt-in installer for AbortController / AbortSignal on a target global.
 */
export function installAbort(target = globalThis) {
  const installed = [];
  if (typeof target.AbortController !== "function") {
    target.AbortController = class AbortController {
      #inner = createAbortController();
      get signal() {
        return this.#inner.signal;
      }
      abort(reason) {
        this.#inner.abort(reason);
      }
    };
    installed.push("AbortController");
  }
  if (typeof target.AbortSignal !== "function") {
    // Minimal constructor surface; real signals come from controllers
    target.AbortSignal = class AbortSignal {
      static timeout(ms) {
        return createTimeoutSignal(ms);
      }
      static abort(reason) {
        const c = createAbortController();
        c.abort(reason);
        return c.signal;
      }
    };
    installed.push("AbortSignal");
  } else {
    if (typeof target.AbortSignal.timeout !== "function") {
      target.AbortSignal.timeout = (ms) => createTimeoutSignal(ms);
      target.AbortSignal.timeout.__crossjsFallback = true;
      installed.push("AbortSignal.timeout");
    }
  }
  return { installed };
}
