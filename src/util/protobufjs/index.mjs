import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const protobuf = require('./index.cjs');
export default protobuf;
export const { build, Writer, BufferWriter, Reader, BufferReader, util, rpc, roots, configure, load, loadSync, encoder, decoder, verifier, converter, ReflectionObject, Namespace, Root, Enum, Type, Field, OneOf, MapField, Service, Method, Message, wrappers, types, tokenize, parse, common } = protobuf;
