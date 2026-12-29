/**
 * structuredClone helper with progressive fallbacks.
 * Prefer native structuredClone; otherwise MessageChannel transfer;
 * finally JSON for plain data (with documented limitations).
 */
export function structuredCloneSupport(target = globalThis) {
  return {
    native: typeof target.structuredClone === "function",
    messageChannel: typeof target.MessageChannel === "function"
  };
}

export function structuredClonePolyfill(value, options, target = globalThis) {
  if (typeof target.structuredClone === "function") {
    return target.structuredClone(value, options);
  }

  // Transfer list not supported in fallbacks beyond native
  if (options && options.transfer && options.transfer.length) {
    throw new Error(
      "structuredClone transfer list requires native structuredClone"
    );
  }

  // MessageChannel structured clone algorithm (same realm)
  if (typeof target.MessageChannel === "function") {
    return new Promise((resolve, reject) => {
      const { port1, port2 } = new target.MessageChannel();
      const cleanup = () => {
        try { port1.close?.(); } catch {}
        try { port2.close?.(); } catch {}
      };
      port2.onmessage = (ev) => { cleanup(); resolve(ev.data); };
      port2.onmessageerror = (ev) => { cleanup(); reject(ev); };
      try { port1.postMessage(value); }
      catch (error) { cleanup(); reject(error); }
    });
  }

  // Sync JSON fallback — loses functions, undefined, bigint, cyclic, etc.
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (e) {
    throw new Error(
      "structuredClone unavailable and JSON fallback failed: " + e.message
    );
  }
}

/**
 * Synchronous structured clone when native exists; otherwise JSON-only
 * sync path (MessageChannel path is async and not used here).
 */
export function structuredCloneSync(value, target = globalThis) {
  if (typeof target.structuredClone === "function") {
    return target.structuredClone(value);
  }
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (e) {
    throw new Error(
      "structuredClone unavailable; JSON fallback failed: " + e.message
    );
  }
}

export function installStructuredClone(target = globalThis) {
  if (typeof target.structuredClone === "function") return { installed: [] };
  // Install sync JSON-based fallback as global (documented limitations)
  target.structuredClone = function structuredClone(value, options) {
    if (options && options.transfer && options.transfer.length) {
      throw new DOMExceptionCompat(
        "Transfer list requires native structuredClone",
        "DataCloneError"
      );
    }
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      throw new DOMExceptionCompat("Failed to clone", "DataCloneError");
    }
  };
  return { installed: ["structuredClone"] };
}

function DOMExceptionCompat(message, name) {
  const e = new Error(message);
  e.name = name || "Error";
  return e;
}
