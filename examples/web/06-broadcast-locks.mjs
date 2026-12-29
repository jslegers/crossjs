/**
 * Sample: BroadcastChannel + navigator.locks.
 */
import { createBroadcastChannel, createLocks } from "../../modules/web/src/browser-apis.js";

const a = createBroadcastChannel("demo");
const b = createBroadcastChannel("demo");
b.onmessage = (e) => console.log("channel got:", e.data);
a.postMessage({ hello: "world" });

const locks = createLocks();
await locks.request("resource", async (lock) => {
  console.log("held lock:", lock.name, lock.mode);
});
console.log("lock query:", await locks.query());
a.close();
b.close();
