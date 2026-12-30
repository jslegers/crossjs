/** PostgreSQL-only dependency boundary. */
import pg from 'pg';
import PGCursor from 'pg-cursor';
export { pg, PGCursor };
export function supportsNativeLogicalReplication(nodeVersion = process.versions.node) {
  const major = Number.parseInt(String(nodeVersion).split('.')[0], 10);
  return Number.isInteger(major) && major >= 22;
}
export async function loadLogicalReplication(nodeVersion = process.versions.node) {
  if (supportsNativeLogicalReplication(nodeVersion)) {
    try { return await import('pg-logical-replication'); }
    catch (cause) { if (cause?.code !== 'ERR_MODULE_NOT_FOUND' && cause?.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw cause; }
  }
  return import('./compat/index.js');
}
