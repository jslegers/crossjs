import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const protobuf = require('./minimal.cjs');
export default protobuf;
export const { build, Writer, BufferWriter, Reader, BufferReader, util, rpc, roots, configure } = protobuf;
