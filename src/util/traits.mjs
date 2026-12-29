// GENERATED from src/util/traits.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {

/**
 * Lightweight structural traits for JavaScript objects.
 *
 * A trait describes required methods/properties and optional default methods.
 * Unlike Rust traits, conformance is checked at runtime and implementations
 * are attached to individual objects or prototypes.
 * @publicApi
 * @module util.traits
 */

/** @param {unknown} value @returns {value is object|Function} */
function isObjectLike(value) {
  return value !== null && (typeof value === 'object' || typeof value === 'function');
}

/** @param {string} name @param {{methods?:Array<string|symbol>,properties?:Array<string|symbol>,defaults?:object}} specification */
function defineTrait(name, specification = {}) {
  if (typeof name !== 'string' || name.trim() === '') throw new TypeError('Trait name must be a non-empty string');
  if (!isObjectLike(specification)) throw new TypeError('Trait specification must be an object');
  const methods = Array.from(specification.methods || []);
  const properties = Array.from(specification.properties || []);
  const defaults = specification.defaults || {};
  if (!isObjectLike(defaults)) throw new TypeError('Trait defaults must be an object');
  for (const key of methods) if (typeof key !== 'string' && typeof key !== 'symbol') throw new TypeError('Trait method keys must be strings or symbols');
  for (const key of properties) if (typeof key !== 'string' && typeof key !== 'symbol') throw new TypeError('Trait property keys must be strings or symbols');
  for (const key of Reflect.ownKeys(defaults)) {
    if (typeof defaults[key] !== 'function') throw new TypeError('Trait default members must be functions: ' + String(key));
    if (!methods.includes(key)) methods.push(key);
  }
  const uniqueMethods = Object.freeze(Array.from(new Set(methods)));
  const uniqueProperties = Object.freeze(Array.from(new Set(properties)));
  const frozenDefaults = Object.freeze(Object.assign(Object.create(null), defaults));
  const trait = {
    name,
    methods: uniqueMethods,
    properties: uniqueProperties,
    defaults: frozenDefaults,
    is(value) { return isTrait(value, trait); },
    assert(value) { assertTrait(value, trait); return value; },
    implement(target, implementation) { return implementTrait(target, trait, implementation); }
  };
  return Object.freeze(trait);
}

/**
 * Apply an implementation and missing default methods to an object/prototype,
 * then validate its structural conformance.
 * @param {object|Function} target
 * @param {ReturnType<typeof defineTrait>} trait
 * @param {object} [implementation]
 * @returns {object|Function}
 */
function implementTrait(target, trait, implementation = {}) {
  if (!isObjectLike(target)) throw new TypeError('Trait target must be an object or function');
  if (!trait || typeof trait.name !== 'string' || !Array.isArray(trait.methods)) throw new TypeError('Expected a trait definition');
  if (!isObjectLike(implementation)) throw new TypeError('Trait implementation must be an object');
  for (const key of Reflect.ownKeys(implementation)) {
    const descriptor = Object.getOwnPropertyDescriptor(implementation, key);
    if (descriptor && descriptor.enumerable) Object.defineProperty(target, key, {
      configurable: true, enumerable: false, writable: true, value: implementation[key]
    });
  }
  for (const key of Reflect.ownKeys(trait.defaults)) {
    if (!(key in target)) Object.defineProperty(target, key, {
      configurable: true, enumerable: false, writable: true, value: trait.defaults[key]
    });
  }
  assertTrait(target, trait);
  return target;
}

/** @param {unknown} value @param {ReturnType<typeof defineTrait>} trait */
function isTrait(value, trait) {
  if (!isObjectLike(value) || !trait || !Array.isArray(trait.methods) || !Array.isArray(trait.properties)) return false;
  return trait.methods.every(key => typeof value[key] === 'function') &&
    trait.properties.every(key => key in value);
}

/** @param {unknown} value @param {ReturnType<typeof defineTrait>} trait */
function assertTrait(value, trait) {
  if (!trait || typeof trait.name !== 'string') throw new TypeError('Expected a trait definition');
  if (!isObjectLike(value)) throw new TypeError('Value does not implement trait ' + trait.name + ': expected an object');
  const missing = [];
  for (const key of trait.methods) if (typeof value[key] !== 'function') missing.push(String(key) + '()');
  for (const key of trait.properties) if (!(key in value)) missing.push(String(key));
  if (missing.length) throw new TypeError('Value does not implement trait ' + trait.name + '; missing: ' + missing.join(', '));
}

module.exports = { defineTrait, implementTrait, isTrait, assertTrait };
})(module, module.exports);

export default module.exports;
export const { defineTrait, implementTrait, isTrait, assertTrait } = module.exports;
