/**
 * Sample: opt-in polyfills on a clean object (or globalThis).
 */
import { installAll, featureReport } from "../../modules/web/src/browser-apis.js";

const sandbox = Object.create(null);
// Provide minimal globals some installers expect
sandbox.Object = Object;
sandbox.Array = Array;
sandbox.String = String;
sandbox.Promise = Promise;
sandbox.Map = Map;
sandbox.Set = Set;
sandbox.queueMicrotask = queueMicrotask;
sandbox.TextEncoder = TextEncoder;
sandbox.TextDecoder = TextDecoder;

const { installed } = installAll(globalThis);
console.log("Installed (gaps only on this runtime):", installed);
console.log("Feature report keys:", Object.keys(featureReport()));
