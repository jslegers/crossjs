/**
 * Optional reactive DOM utilities powered by the source-internalized @webqit/realdom
 * 2.1.40 implementation. Importing this module does not load RealDOM or patch
 * the host. Call installRealDOM() explicitly in a real DOM environment.
 *
 * The adapter disables upstream prototype polyfills by default. It also uses
 * a demand-driven requestAnimationFrame scheduler and exposes destroy().
 *
 * @module dom-realtime
 * @publicApi
 */

const REALDOM_MODULE = './vendor/@webqit/realdom/src/index.js';

/**
 * Reports whether the target has the real DOM primitives required by RealDOM.
 * This is a capability check, not a claim of full DOM standards conformance.
 *
 * @function realDOMSupport
 * @param {object} [target=globalThis] Window-like host.
 * @returns {{available:boolean,document:boolean,querySelector:boolean,mutationObserver:boolean,requestAnimationFrame:boolean,version:string}}
 */
export function realDOMSupport(target = globalThis) {
  const document = !!target?.document;
  return {
    available: document &&
      typeof target.MutationObserver === 'function' &&
      typeof target.document.querySelector === 'function' &&
      typeof target.document.querySelectorAll === 'function',
    document,
    querySelector: typeof target?.document?.querySelector === 'function' &&
      typeof target?.document?.querySelectorAll === 'function',
    mutationObserver: typeof target?.MutationObserver === 'function',
    requestAnimationFrame: typeof target?.requestAnimationFrame === 'function',
    version: '2.1.40'
  };
}

/**
 * Loads the source-internalized RealDOM module without initializing it.
 * The optional importer exists for deterministic tests and custom bundlers.
 *
 * @function loadRealDOM
 * @param {{importer?:(specifier:string)=>Promise<object>}} [options]
 * @returns {Promise<object>} The RealDOM module namespace.
 */
export async function loadRealDOM(options = {}) {
  const importer = options.importer || ((specifier) => import(specifier));
  const module = await importer(REALDOM_MODULE);
  if (typeof module?.default !== 'function') {
    throw new TypeError('The internalized RealDOM source module has no initializer');
  }
  return module;
}

/**
 * Explicitly initializes RealDOM on a browser-like target.
 *
 * Prototype polyfills are disabled by default; set `polyfills: true` only if
 * the host needs RealDOM's CSS.escape, Node.isConnected and Element.matches
 * fallbacks. Query-selector prototype interception is a separate opt-in.
 *
 * @function installRealDOM
 * @param {object} [target=globalThis] Window-like host with a real Document and MutationObserver.
 * @param {{polyfills?:boolean,polyfillQuerySelectors?:boolean,importer?:(specifier:string)=>Promise<object>}} [options]
 * @returns {Promise<{installed:string[],reused:boolean,realdom:object,support:object,destroy:()=>boolean}>}
 */
export async function installRealDOM(target = globalThis, options = {}) {
  if (!target || (typeof target !== 'object' && typeof target !== 'function')) {
    throw new TypeError('RealDOM target must be an object');
  }
  const support = realDOMSupport(target);
  if (!support.available) {
    throw new Error('RealDOM requires a real Document, querySelector/querySelectorAll and MutationObserver');
  }

  const existing = target.webqit?.realdom;
  if (existing) {
    return {
      installed: [],
      reused: true,
      realdom: existing,
      support,
      destroy: () => destroyRealDOM(target)
    };
  }

  const module = await loadRealDOM(options);
  const realdom = module.default.call(target, {
    polyfills: options.polyfills === true,
    polyfillQuerySelectors: options.polyfillQuerySelectors === true
  });
  return {
    installed: ['webqit.realdom'],
    reused: false,
    realdom,
    support,
    destroy: () => destroyRealDOM(target)
  };
}

/**
 * Returns the initialized RealDOM API from a target, if present.
 *
 * @function getRealDOM
 * @param {object} [target=globalThis]
 * @returns {object|null}
 */
export function getRealDOM(target = globalThis) {
  return target?.webqit?.realdom || null;
}

/**
 * Destroys the RealDOM scheduler and active live-query observers.
 * Direct realtime observers created by the caller must be disconnected using
 * the disconnectable returned by their observe/query call.
 *
 * @function destroyRealDOM
 * @param {object} [target=globalThis]
 * @returns {boolean} Whether an initialized RealDOM instance was destroyed.
 */
export function destroyRealDOM(target = globalThis) {
  const realdom = target?.webqit?.realdom;
  if (!realdom || typeof realdom.destroy !== 'function') return false;
  return realdom.destroy();
}
