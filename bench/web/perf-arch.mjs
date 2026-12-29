import { performance } from "node:perf_hooks";
import {
  installAll,
  resolveHttpFetch,
  resolveWebSocket,
  featureReport
} from "../../modules/web/src/browser-apis.js";

function bench(name, fn, n = 1000) {
  for (let i = 0; i < 50; i++) fn();
  const t0 = performance.now();
  for (let i = 0; i < n; i++) fn();
  const ms = performance.now() - t0;
  console.log(`${name}: ${(ms / n * 1000).toFixed(3)} µs/op (${n} iters)`);
}

bench("installAll idempotent", () => installAll(globalThis));
bench("installAll skipHeavy+skipDom", () =>
  installAll(globalThis, { skipHeavy: true, skipDom: true, skipObservers: true })
);
bench("featureReport cached", () => featureReport());
bench("featureReport fresh", () => featureReport(globalThis, { fresh: true }));

await resolveHttpFetch();
bench("resolveHttpFetch cached", () => {
  // sync path after first resolve returns promise already settled from cache map
  return resolveHttpFetch();
});

try {
  await resolveWebSocket();
  bench("resolveWebSocket cached", () => resolveWebSocket());
} catch (e) {
  console.log("WebSocket resolve:", e.message);
}
