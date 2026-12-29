/**
 * structuredClone helper with progressive fallbacks.
 * Prefer native structuredClone; otherwise a synchronous JSON copy
 * for plain data (with documented limitations).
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

  // MessageChannel delivers asynchronously, so it cannot back this synchronous API.
  return structuredCloneSync(value, target);
}

/**
 * Synchronous structured clone when native exists; otherwise JSON-only
 * (loses types such as Date, Map and undefined; rejects cycles and BigInt).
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
