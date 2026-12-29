/**
 * Sample: pure-JS streams fallback + FormData multipart blob.
 */
import {
  installMinimalStreams,
  createFormData,
  createBlob
} from "../../modules/web/src/browser-apis.js";

const g = {};
installMinimalStreams(g, { force: true });

const rs = new g.ReadableStream({
  start(c) {
    c.enqueue(new TextEncoder().encode("hello "));
    c.enqueue(new TextEncoder().encode("streams"));
    c.close();
  }
});
const reader = rs.getReader();
let out = "";
while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  out += new TextDecoder().decode(value);
}
console.log("stream text:", out);

const fd = createFormData();
fd.append("name", "crossjs");
fd.append("file", createBlob(["file-bytes"], { type: "text/plain" }), "a.txt");
const blob = await fd.toBlob();
console.log("multipart type:", blob.type, "size:", blob.size);
