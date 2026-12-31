import { VirtualFS } from '../runtime/index.mjs';

const fs = new VirtualFS();
fs.mkdirSync('/workspace', { recursive: true });
fs.writeFileSync('/workspace/report.txt', 'draft');

// A hard link shares file content; a symbolic link resolves a path.
fs.linkSync('/workspace/report.txt', '/workspace/report-copy.txt');
fs.symlinkSync('report.txt', '/workspace/current-report.txt');
fs.writeFileSync('/workspace/report-copy.txt', 'published');

console.log('Symbolic link target:', fs.readlinkSync('/workspace/current-report.txt'));
console.log('Resolved content:', fs.readFileSync('/workspace/current-report.txt', 'utf8'));
console.log('Hard-link count:', fs.statSync('/workspace/report.txt').nlink);

// Permission bits are simulated metadata, not host OS security boundaries.
fs.chmodSync('/workspace/report.txt', 0o400);
try {
  fs.accessSync('/workspace/report.txt', 2);
} catch (error) {
  console.log('Write permission denied:', error.code);
}

// Snapshot v3 preserves links, ownership, permissions and timestamps.
const restored = VirtualFS.fromSnapshot(JSON.parse(JSON.stringify(fs.snapshot())));
console.log('Restored report:', restored.readFileSync('/workspace/current-report.txt', 'utf8'));
console.log('Restored mode:', (restored.statSync('/workspace/report.txt').mode & 0o777).toString(8));
