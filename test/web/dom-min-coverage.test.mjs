import test from "node:test";
import assert from "node:assert/strict";
import {
  createTextNode,
  createComment,
  createElement,
  createDocumentFragment,
  createDocument,
  parseHTML,
  domMinSupport,
  installDomMin,
  ELEMENT_NODE,
  TEXT_NODE,
  COMMENT_NODE,
  DOCUMENT_NODE,
  DOCUMENT_FRAGMENT_NODE
} from "../../modules/web/src/dom-min.js";

test("minimal DOM creates nodes, maintains ownership and supports tree mutations", () => {
  const doc = createDocument();
  assert.equal(doc.nodeType, DOCUMENT_NODE);
  assert.equal(doc.ownerDocument, doc);
  assert.equal(doc.documentElement.tagName, "HTML");
  assert.equal(doc.head.parentNode, doc.documentElement);
  assert.equal(doc.body.parentNode, doc.documentElement);

  const root = doc.createElement("section");
  const a = doc.createTextNode("a");
  const b = doc.createComment("b");
  assert.equal(root.nodeType, ELEMENT_NODE);
  assert.equal(a.nodeType, TEXT_NODE);
  assert.equal(b.nodeType, COMMENT_NODE);
  root.appendChild(a);
  root.appendChild(b);
  assert.equal(a.ownerDocument, doc);
  assert.equal(a.nextSibling, b);
  assert.equal(b.previousSibling, a);

  const c = doc.createElement("span");
  root.insertBefore(c, b);
  assert.equal(c.nextSibling, b);
  assert.equal(b.previousSibling, c);
  root.insertBefore(b, null);
  assert.equal(root.lastChild, b);
  assert.throws(() => root.insertBefore(doc.createElement("i"), doc.createElement("missing")), /NotFoundError/);
  assert.equal(root.removeChild(c), c);
  assert.equal(c.parentNode, null);
  assert.throws(() => root.removeChild(c), /NotFoundError/);

  const fragment = doc.createDocumentFragment();
  assert.equal(fragment.nodeType, DOCUMENT_FRAGMENT_NODE);
  fragment.appendChild(doc.createElement("em"));
  assert.equal(fragment.cloneNode(true).childNodes.length, 0);
  assert.equal(createDocumentFragment().nodeType, DOCUMENT_FRAGMENT_NODE);
  assert.equal(createTextNode(0).textContent, "0");
  assert.equal(createComment("note").nodeValue, "note");
  assert.equal(createElement("aside").localName, "aside");
});

test("minimal DOM attributes, classList, text and clone operations cover edge cases", () => {
  const el = createElement("div");
  assert.equal(el.id, "");
  el.id = "root";
  el.className = "alpha";
  assert.equal(el.getAttribute("id"), "root");
  assert.equal(el.hasAttribute("missing"), false);
  assert.deepEqual(el.getAttributeNames(), ["id", "class"]);
  el.setAttribute("data-value", 4);
  assert.equal(el.getAttribute("data-value"), "4");
  el.removeAttribute("data-value");
  assert.equal(el.hasAttribute("data-value"), false);

  el.classList.add("beta", "gamma", "beta");
  assert.equal(el.classList.contains("beta"), true);
  el.classList.remove("alpha");
  assert.equal(el.classList.toggle("delta"), true);
  assert.equal(el.classList.toggle("delta"), false);
  assert.equal(el.classList.toggle("forced", true), true);
  assert.equal(el.classList.toggle("forced", false), false);

  el.textContent = "hello <world>";
  assert.equal(el.textContent, "hello <world>");
  assert.equal(el.innerHTML, "hello &lt;world&gt;");
  el.textContent = "";
  assert.equal(el.childNodes.length, 0);
  el.innerHTML = "<b title='quoted'>bold</b><br><!--tail-->";
  assert.equal(el.children.length, 2);
  assert.equal(el.querySelector("b").getAttribute("title"), "quoted");
  assert.match(el.innerHTML, /<b title="quoted">bold<\/b><br><!--tail-->/);

  const shallow = el.cloneNode(false);
  assert.equal(shallow.tagName, "DIV");
  assert.equal(shallow.className, el.className);
  assert.equal(shallow.childNodes.length, 0);
  const deep = el.cloneNode(true);
  assert.equal(deep.innerHTML, el.innerHTML);
  assert.equal(deep.ownerDocument, null);
});

test("minimal HTML parsing and selector helpers support common selector forms", () => {
  const doc = parseHTML('<main id="app" class="shell ready"><p data-kind="intro">Hello</p><p class="item">World</p></main>');
  const main = doc.getElementById("app");
  assert.equal(main.tagName, "MAIN");
  assert.equal(doc.querySelector("#app"), main);
  assert.equal(doc.querySelector("main.shell"), main);
  assert.equal(doc.querySelector("[data-kind]")?.tagName, "P");
  assert.equal(doc.querySelector('[data-kind="intro"]').textContent, "Hello");
  assert.equal(doc.querySelector("p.item").textContent, "World");
  assert.equal(doc.querySelector("p, aside").tagName, "P");
  assert.equal(doc.querySelector("aside"), null);
  assert.equal(doc.querySelectorAll("p").length, 2);
  assert.equal(doc.getElementsByTagName("*").length >= 5, true);
  assert.equal(doc.getElementsByClassName("ready")[0], main);
  assert.equal(main.closest("body"), doc.body);
  assert.equal(main.closest("aside"), null);
  assert.equal(doc.querySelectorAll("*").length, doc.getElementsByTagName("*").length);
  assert.equal(main.children[0].parentNode, main);
});

test("minimal DOM support and installer preserve existing browser documents", () => {
  const existing = { document: { createElement() {} }, Document: function Document() {}, Element: function Element() {} };
  assert.deepEqual(installDomMin(existing), { installed: [], skipped: ["real-document-present"] });
  assert.equal(domMinSupport(existing).fullBrowserDOM, true);

  const target = {};
  const result = installDomMin(target);
  assert.deepEqual(result, { installed: ["document (minimal)"] });
  assert.equal(typeof target.document.createElement, "function");
  assert.equal(typeof target.Document, "function");
  assert.equal(domMinSupport(target).fullBrowserDOM, true);
  const report = domMinSupport({});
  assert.equal(report.Document, false);
  assert.equal(report.Element, false);
  assert.equal(report.fullBrowserDOM, false);
  assert.match(report.note, /not 100% browser DOM/);
});
