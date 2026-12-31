// Runs the examples so they cannot silently go stale.
import { it } from 'node:test';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Runtime examples are maintained under src/util/examples.
for (const [dir, pattern] of [['es', /\.mjs$/], ['node', /\.mjs$/], ['util', /^\d\d-.*\.mjs$/], ['web', /\.mjs$/]]) {
  const base = new URL(`../../src/${dir}/examples/`, import.meta.url);
  for (const file of readdirSync(base).filter(f => pattern.test(f) && !f.includes('fetch'))) {
    it(`example ${dir}/${file} runs`, () => {
      execFileSync(process.execPath, [fileURLToPath(new URL(file, base))], { stdio: 'pipe', timeout: 30000 });
    });
  }
}
