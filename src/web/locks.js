/**
 * @module locks
 */
/** Web Locks API subset (exclusive, same-realm) */
const held = new Map();
const waiters = new Map();

export async function requestLock(name, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }
  options = options || {};
  const mode = options.mode || "exclusive";
  const ifAvailable = !!options.ifAvailable;
  const n = String(name);

  const tryAcquire = () => {
    if (!held.has(n)) {
      held.set(n, mode);
      return true;
    }
    return false;
  };

  if (!tryAcquire()) {
    if (ifAvailable) return callback(null);
    await new Promise((resolve) => {
      if (!waiters.has(n)) waiters.set(n, []);
      waiters.get(n).push(resolve);
    });
    held.set(n, mode);
  }

  const lock = { name: n, mode };
  try {
    return await callback(lock);
  } finally {
    held.delete(n);
    const q = waiters.get(n) || [];
    const next = q.shift();
    if (next) next();
    else waiters.delete(n);
  }
}

export function createLocks() {
  return {
    request: (name, options, cb) => requestLock(name, options, cb),
    async query() {
      return {
        held: [...held.entries()].map(([name, mode]) => ({ name, mode, clientId: "crossjs" })),
        pending: []
      };
    }
  };
}

export function installLocks(target = globalThis) {
  if (target.navigator?.locks) return { installed: [] };
  if (!target.navigator) target.navigator = {};
  target.navigator.locks = createLocks();
  return { installed: ["navigator.locks"] };
}
