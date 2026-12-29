/**
 * Sample: host WebAssembly + WASI context (empty module instantiate).
 */
import {
  createWasiContext,
  instantiateWasm,
  resolveWasmEngine
} from "../../modules/web/src/browser-apis.js";

const eng = await resolveWasmEngine();
console.log("wasm engine:", eng.engine, "host:", eng.hostWebAssembly);

// Minimal empty wasm module
const bytes = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00
]);
const { instance } = await instantiateWasm(bytes, {});
console.log("instance exports:", Object.keys(instance.exports));

const wasi = createWasiContext({ args: ["demo"], env: { HELLO: "1" } });
console.log("WASI export names sample:", Object.keys(wasi.exports).slice(0, 8).join(", "));
