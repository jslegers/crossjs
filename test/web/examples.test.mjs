// Runs the examples so they cannot silently go stale.
import { it } from 'node:test';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Numbered 01-09 runtime examples run through `npm run test:examples`.
for (const [dir, pattern] of [['es', /\.mjs$/], ['node', /\.mjs$/], ['util/runtime', /^1\d-.*\.mjs$/], ['web', /\.mjs$/]]) {
  const base = new URL(`../../src/${dir}/examples/`, import.meta.url);
  for (const file of readdirSync(base).filter(f => pattern.test(f) && !f.includes('fetch'))) {
    it(`example ${dir}/${file} runs`, () => {
      execFileSync(process.execPath, [fileURLToPath(new URL(file, base))], { stdio: 'pipe', timeout: 30000 });
    });
  }
}
