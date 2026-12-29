// Runs the examples so they cannot silently go stale.
import { it } from 'node:test';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

for (const dir of ['core', 'web']) {
  const base = new URL(`../../examples/${dir}/`, import.meta.url);
  for (const file of readdirSync(base).filter(f => f.endsWith('.mjs') && !f.includes('fetch'))) {
    it(`example ${dir}/${file} runs`, () => {
      execFileSync(process.execPath, [fileURLToPath(new URL(file, base))], { stdio: 'pipe', timeout: 30000 });
    });
  }
}
