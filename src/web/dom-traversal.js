/**
 * Safe, opt-in DOM compatibility helpers.
 * These helpers do not replace native browser implementations.
 */
export function matches(element, selector) {
  if (!element || typeof selector !== "string") throw new TypeError("Invalid element or selector");
  const fn = element.matches || element.msMatchesSelector || element.webkitMatchesSelector;
  if (typeof fn !== "function") throw new Error("Element.matches is unavailable");
  return fn.call(element, selector);
}

export function closest(element, selector) {
  if (!element || typeof selector !== "string") throw new TypeError("Invalid element or selector");
  if (typeof element.closest === "function") return element.closest(selector);
  let current = element;
  while (current && current.nodeType === 1) {
    if (matches(current, selector)) return current;
    current = current.parentElement || current.parentNode;
  }
  return null;
}

export function querySelectorAll(root, selector) {
  if (!root || typeof root.querySelectorAll !== "function") throw new TypeError("Invalid query root");
  return Array.prototype.slice.call(root.querySelectorAll(selector));
}

export function installDOMTraversal(target = globalThis) {
  const proto = target.Element && target.Element.prototype;
  if (!proto) return { installed: [], skipped: ["Element"] };
  const installed = [];
  if (!proto.matches) {
    const fn = function (selector) {
      const native = this.msMatchesSelector || this.webkitMatchesSelector;
      if (!native) throw new Error("No native selector matcher available");
      return native.call(this, selector);
    };
    Object.defineProperty(proto, "matches", { configurable: true, writable: true, value: fn });
    installed.push("Element.prototype.matches");
  }
  if (!proto.closest) {
    Object.defineProperty(proto, "closest", {
      configurable: true, writable: true,
      value: function (selector) {
        let node = this;
        while (node && node.nodeType === 1) {
          if (matches(node, selector)) return node;
          node = node.parentElement || node.parentNode;
        }
        return null;
      }
    });
    installed.push("Element.prototype.closest");
  }
  return { installed, skipped: [] };
}
