/**
 * Lightweight performance smoke benchmarks (Node).
 * Not a substitute for full regression suites; useful for quick CI gates.
 */
import { performance } from "node:perf_hooks";
import {
  createMemoryStorage,
  createStorageAdapter,
  createURL,
  createURLPattern,
  streamsSupport
} from "../../modules/web/src/browser-apis.js";

function bench(name, fn, iterations = 5000) {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn(i);
  const ms = performance.now() - start;
  return { name, iterations, ms: Number(ms.toFixed(2)), opsPerSec: Math.round(iterations / (ms / 1000)) };
}

const results = [];

const store = createStorageAdapter(createMemoryStorage());
results.push(
  await (async () => {
    const start = performance.now();
    for (let i = 0; i < 2000; i++) {
      await store.set("k" + i, i);
      await store.get("k" + i);
    }
    const ms = performance.now() - start;
    return { name: "storage-set-get", iterations: 2000, ms: Number(ms.toFixed(2)) };
  })()
);

results.push(
  bench("url-construct", (i) => {
    createURL("https://example.com/path/" + i + "?q=" + i);
  })
);

results.push(
  bench("urlpattern-test", (i) => {
    const p = createURLPattern({ pathname: "/items/:id" });
    p.test({ pathname: "/items/" + i });
  }, 2000)
);

console.log(JSON.stringify({ benchmark: "smoke", results }, null, 2));
