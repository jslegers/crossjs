/**
 * Sample: minimal DOM on Node — parse HTML and query.
 */
import { parseHTML, createDocument, createDOMParser } from "../../modules/web/src/browser-apis.js";

const doc = parseHTML(`
  <main class="app">
    <h1 id="title">Hello</h1>
    <p data-x="1">CrossJS</p>
  </main>
`);

console.log("title:", doc.querySelector("#title")?.textContent);
console.log("data-x:", doc.querySelector("[data-x]")?.getAttribute("data-x"));
console.log("h1 count:", doc.querySelectorAll("h1").length);

const fresh = createDocument();
const el = fresh.createElement("div");
el.className = "box";
el.textContent = "ok";
fresh.body.appendChild(el);
console.log("body html:", fresh.body.innerHTML);

const parser = createDOMParser();
const d2 = parser.parseFromString("<ul><li>a</li><li>b</li></ul>", "text/html");
console.log("li:", d2.querySelectorAll("li").length);
