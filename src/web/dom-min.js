/**
 * Minimal pure-JS DOM (Document / Element / Text / fragment).
 *
 * Design informed by linkedom (MIT) — original CrossJS implementation.
 * NOT a full browser engine. No layout, CSSOM, canvas, WebGL, or HTML parsing
 * parity with Chromium/Firefox/WebKit.
 *
 * Playwright cannot be internalized for DOM: it automates real browsers and
 * requires external browser binaries. jsdom is a large multi-package DOM
 * implementation and is not vendored here (zero production dependencies).
 *
 * Use this for light SSR / testing. For 100% DOM, run in a real browser
 * (or drive one via Playwright externally).
 */

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const COMMENT_NODE = 8;
const DOCUMENT_NODE = 9;
const DOCUMENT_FRAGMENT_NODE = 11;

function createNode(type) {
  const node = {
    nodeType: type,
    parentNode: null,
    ownerDocument: null,
    childNodes: [],
    get firstChild() {
      return this.childNodes[0] || null;
    },
    get lastChild() {
      return this.childNodes[this.childNodes.length - 1] || null;
    },
    get nextSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.childNodes.indexOf(this);
      return this.parentNode.childNodes[i + 1] || null;
    },
    get previousSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.childNodes.indexOf(this);
      return i > 0 ? this.parentNode.childNodes[i - 1] : null;
    },
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      child.ownerDocument = this.ownerDocument || (this.nodeType === DOCUMENT_NODE ? this : null);
      this.childNodes.push(child);
      return child;
    },
    removeChild(child) {
      const i = this.childNodes.indexOf(child);
      if (i === -1) throw new Error("NotFoundError");
      this.childNodes.splice(i, 1);
      child.parentNode = null;
      return child;
    },
    insertBefore(newNode, ref) {
      if (newNode.parentNode) newNode.parentNode.removeChild(newNode);
      newNode.parentNode = this;
      newNode.ownerDocument = this.ownerDocument || (this.nodeType === DOCUMENT_NODE ? this : null);
      if (!ref) {
        this.childNodes.push(newNode);
      } else {
        const i = this.childNodes.indexOf(ref);
        if (i === -1) throw new Error("NotFoundError");
        this.childNodes.splice(i, 0, newNode);
      }
      return newNode;
    },
    cloneNode(deep) {
      if (this.nodeType === TEXT_NODE) return createTextNode(this.data);
      if (this.nodeType === COMMENT_NODE) return createComment(this.data);
      if (this.nodeType === ELEMENT_NODE) {
        const el = createElement(this.tagName);
        for (const [k, v] of Object.entries(this._attrs || {})) el.setAttribute(k, v);
        if (deep) for (const c of this.childNodes) el.appendChild(c.cloneNode(true));
        return el;
      }
      return createDocumentFragment();
    }
  };
  return node;
}

export function createTextNode(data = "") {
  const n = createNode(TEXT_NODE);
  n.data = String(data);
  n.nodeValue = n.data;
  n.textContent = n.data;
  return n;
}

export function createComment(data = "") {
  const n = createNode(COMMENT_NODE);
  n.data = String(data);
  n.nodeValue = n.data;
  return n;
}

export function createElement(tagName) {
  const el = createNode(ELEMENT_NODE);
  el.tagName = String(tagName).toUpperCase();
  el.localName = String(tagName).toLowerCase();
  el._attrs = Object.create(null);
  el.classList = {
    _el: el,
    add(...names) {
      const set = new Set((el.getAttribute("class") || "").split(/\s+/).filter(Boolean));
      names.forEach((n) => set.add(n));
      el.setAttribute("class", [...set].join(" "));
    },
    remove(...names) {
      const set = new Set((el.getAttribute("class") || "").split(/\s+/).filter(Boolean));
      names.forEach((n) => set.delete(n));
      el.setAttribute("class", [...set].join(" "));
    },
    contains(n) {
      return (el.getAttribute("class") || "").split(/\s+/).includes(n);
    },
    toggle(n, force) {
      const has = this.contains(n);
      if (force === true || (!has && force !== false)) this.add(n);
      else this.remove(n);
      return this.contains(n);
    }
  };
  el.setAttribute = (name, value) => {
    el._attrs[String(name).toLowerCase()] = String(value);
  };
  el.getAttribute = (name) => {
    const v = el._attrs[String(name).toLowerCase()];
    return v === undefined ? null : v;
  };
  el.hasAttribute = (name) => String(name).toLowerCase() in el._attrs;
  el.removeAttribute = (name) => {
    delete el._attrs[String(name).toLowerCase()];
  };
  el.getAttributeNames = () => Object.keys(el._attrs);
  Object.defineProperty(el, "id", {
    get() {
      return el.getAttribute("id") || "";
    },
    set(v) {
      el.setAttribute("id", v);
    }
  });
  Object.defineProperty(el, "className", {
    get() {
      return el.getAttribute("class") || "";
    },
    set(v) {
      el.setAttribute("class", v);
    }
  });
  Object.defineProperty(el, "innerHTML", {
    get() {
      return serializeChildren(el);
    },
    set(html) {
      el.childNodes.length = 0;
      parseInto(el, String(html));
    }
  });
  Object.defineProperty(el, "textContent", {
    get() {
      return textOf(el);
    },
    set(v) {
      el.childNodes.length = 0;
      if (v) el.appendChild(createTextNode(v));
    }
  });
  Object.defineProperty(el, "children", {
    get() {
      return el.childNodes.filter((c) => c.nodeType === ELEMENT_NODE);
    }
  });
  el.matches = (selector) => matchSelector(el, selector);
  el.querySelector = (selector) => querySelector(el, selector);
  el.querySelectorAll = (selector) => querySelectorAll(el, selector);
  el.closest = (selector) => {
    let n = el;
    while (n && n.nodeType === ELEMENT_NODE) {
      if (matchSelector(n, selector)) return n;
      n = n.parentNode;
    }
    return null;
  };
  return el;
}

export function createDocumentFragment() {
  return createNode(DOCUMENT_FRAGMENT_NODE);
}

export function createDocument() {
  const doc = createNode(DOCUMENT_NODE);
  doc.ownerDocument = doc;
  doc.documentElement = null;
  doc.body = null;
  doc.head = null;
  doc.createElement = (tag) => {
    const el = createElement(tag);
    el.ownerDocument = doc;
    return el;
  };
  doc.createTextNode = (data) => {
    const n = createTextNode(data);
    n.ownerDocument = doc;
    return n;
  };
  doc.createComment = (data) => {
    const n = createComment(data);
    n.ownerDocument = doc;
    return n;
  };
  doc.createDocumentFragment = () => {
    const f = createDocumentFragment();
    f.ownerDocument = doc;
    return f;
  };
  doc.getElementById = (id) => {
    return find(doc, (n) => n.nodeType === ELEMENT_NODE && n.id === id);
  };
  doc.querySelector = (sel) => querySelector(doc, sel);
  doc.querySelectorAll = (sel) => querySelectorAll(doc, sel);
  doc.getElementsByTagName = (tag) => {
    const t = String(tag).toUpperCase();
    return querySelectorAll(doc, "*").filter((n) => t === "*" || n.tagName === t);
  };
  doc.getElementsByClassName = (cls) => {
    return querySelectorAll(doc, "*").filter((n) => n.classList.contains(cls));
  };

  // Skeleton html structure
  const html = doc.createElement("html");
  const head = doc.createElement("head");
  const body = doc.createElement("body");
  html.appendChild(head);
  html.appendChild(body);
  doc.appendChild(html);
  doc.documentElement = html;
  doc.head = head;
  doc.body = body;
  return doc;
}

/** Very small HTML subset parser (tags + text). Not a full HTML5 parser. */
export function parseHTML(html) {
  const doc = createDocument();
  doc.body.innerHTML = "";
  parseInto(doc.body, String(html));
  return doc;
}

function parseInto(parent, html) {
  // Tokenize roughly: tags and text
  const re = /<!--([\s\S]*?)-->|<\/?([a-zA-Z][\w:-]*)((?:\s+[^>]*?)?)\/?>|([^<]+)/g;
  let m;
  const stack = [parent];
  while ((m = re.exec(html))) {
    const current = stack[stack.length - 1];
    if (m[1] != null) {
      current.appendChild(createComment(m[1]));
    } else if (m[2]) {
      const name = m[2].toLowerCase();
      const isClose = html[m.index + 1] === "/";
      const selfClosing =
        /\/>$/.test(m[0]) ||
        /^(br|hr|img|input|meta|link|area|base|col|embed|source|track|wbr)$/i.test(name);
      if (isClose) {
        if (stack.length > 1) stack.pop();
      } else {
        const el = createElement(name);
        parseAttrs(el, m[3] || "");
        current.appendChild(el);
        if (!selfClosing) stack.push(el);
      }
    } else if (m[4]) {
      const t = m[4];
      if (t.trim() || t.includes("\n")) current.appendChild(createTextNode(t));
    }
  }
}

function parseAttrs(el, str) {
  const re = /([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = re.exec(str))) {
    const name = m[1];
    if (name === "/" || !name) continue;
    const val = m[2] ?? m[3] ?? m[4] ?? "";
    el.setAttribute(name, val);
  }
}

function textOf(node) {
  if (node.nodeType === TEXT_NODE) return node.data || "";
  return (node.childNodes || []).map(textOf).join("");
}

function serializeChildren(node) {
  return (node.childNodes || []).map(serializeNode).join("");
}

function serializeNode(node) {
  if (node.nodeType === TEXT_NODE) return escapeText(node.data || "");
  if (node.nodeType === COMMENT_NODE) return `<!--${node.data || ""}-->`;
  if (node.nodeType === ELEMENT_NODE) {
    const attrs = Object.entries(node._attrs || {})
      .map(([k, v]) => ` ${k}="${escapeAttr(v)}"`)
      .join("");
    const open = `<${node.localName}${attrs}>`;
    const voidish = /^(br|hr|img|input|meta|link|area|base|col|embed|source|track|wbr)$/i.test(
      node.localName
    );
    if (voidish) return open;
    return `${open}${serializeChildren(node)}</${node.localName}>`;
  }
  return serializeChildren(node);
}

function escapeText(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}
function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function find(root, pred) {
  const walk = (n) => {
    if (pred(n)) return n;
    for (const c of n.childNodes || []) {
      const f = walk(c);
      if (f) return f;
    }
    return null;
  };
  return walk(root);
}

/** Minimal CSS selector: tag, #id, .class, tag.class, comma lists */
function matchSelector(el, selector) {
  if (!el || el.nodeType !== ELEMENT_NODE) return false;
  const parts = String(selector).split(",").map((s) => s.trim());
  return parts.some((sel) => matchSimple(el, sel));
}

function matchSimple(el, sel) {
  sel = sel.trim();
  if (sel === "*") return true;
  let tag = null;
  let id = null;
  const classes = [];
  // #id
  const idm = sel.match(/#([A-Za-z0-9_-]+)/);
  if (idm) id = idm[1];
  // .class
  const cm = sel.matchAll(/\.([A-Za-z0-9_-]+)/g);
  for (const c of cm) classes.push(c[1]);
  // tag
  const tm = sel.match(/^([A-Za-z][\w:-]*)/);
  if (tm) tag = tm[1].toUpperCase();
  if (tag && el.tagName !== tag) return false;
  if (id && el.id !== id) return false;
  for (const c of classes) if (!el.classList.contains(c)) return false;
  // attribute [name=value] simple
  const am = sel.match(/\[([A-Za-z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]+)))?\]/);
  if (am) {
    const name = am[1];
    const want = am[2] ?? am[3] ?? am[4];
    if (want === undefined) {
      if (!el.hasAttribute(name)) return false;
    } else if (el.getAttribute(name) !== want) return false;
  }
  return true;
}

function querySelector(root, selector) {
  return find(root, (n) => n.nodeType === ELEMENT_NODE && matchSelector(n, selector));
}

function querySelectorAll(root, selector) {
  const out = [];
  const walk = (n) => {
    if (n.nodeType === ELEMENT_NODE && matchSelector(n, selector)) out.push(n);
    for (const c of n.childNodes || []) walk(c);
  };
  walk(root);
  return out;
}

export function domMinSupport(target = globalThis) {
  return {
    Document: typeof target.Document === "function",
    Element: typeof target.Element === "function",
    fullBrowserDOM: typeof target.document === "object" && typeof target.document.createElement === "function",
    note:
      "Minimal pure-JS DOM is not 100% browser DOM. Playwright automates browsers; it is not a DOM implementation."
  };
}

export function installDomMin(target = globalThis) {
  // Do not overwrite a real browser document
  if (typeof target.document === "object" && target.document.createElement) {
    return { installed: [], skipped: ["real-document-present"] };
  }
  const doc = createDocument();
  target.document = doc;
  if (typeof target.Document !== "function") {
    target.Document = function Document() {
      return createDocument();
    };
  }
  return { installed: ["document (minimal)"] };
}

export {
  ELEMENT_NODE,
  TEXT_NODE,
  COMMENT_NODE,
  DOCUMENT_NODE,
  DOCUMENT_FRAGMENT_NODE
};
