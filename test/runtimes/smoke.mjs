import { install, capabilities, installAll } from "../../index.mjs";
const r = install({ mode: "native-first" });
installAll();
const caps = capabilities();
if (!caps.version) throw new Error("missing version");
console.log(
  JSON.stringify({
    ok: true,
    runtime: typeof Deno !== "undefined" ? "deno" : typeof Bun !== "undefined" ? "bun" : "node",
    environment: caps.environment
  })
);
