'use strict';
const {VirtualFS}=require('./src/runtime/virtual-fs.cjs');
const {createWorkerClient,transfer}=require('./src/runtime/worker.cjs');
const {createCrypto}=require('./src/runtime/crypto.cjs');
const compression=require('./src/runtime/compression.cjs');
const {createSandbox}=require('./src/runtime/sandbox.cjs');
const {PackageInstaller}=require('./src/runtime/package-installer.cjs');
const {PersistentVirtualFS}=require('./modules/runtime/persistent-fs.cjs');
module.exports={VirtualFS,createWorkerClient,transfer,createCrypto,compress:compression.compress,decompress:compression.decompress,createSandbox,PackageInstaller,PersistentVirtualFS};
