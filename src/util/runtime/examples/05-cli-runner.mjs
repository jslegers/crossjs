import { VirtualFS, PackageInstaller } from '../../../runtime.mjs';

const fs = new VirtualFS();
const installer = new PackageInstaller(fs);

// The runner is deliberately supplied by the host application. This example
// shows the contract only; it does not evaluate downloaded source code.
const trustedRunner = async context => {
  if (!context.entry) throw new Error('Package has no executable entry point');
  console.log('Would dispatch to an isolated runner:', {
    packageName: context.packageName,
    entry: context.entry,
    args: context.args
  });
  return { dispatched: false, reason: 'Provide an application-owned sandbox' };
};

// After installing a package with a bin entry:
// await installer.install('some-cli-package');
// await installer.runBin('some-cli-package', trustedRunner, ['--help']);
console.log('Runner configured:', typeof trustedRunner === 'function');
