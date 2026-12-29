import { satisfiesVersion, compareVersion } from '../../modules/runtime/package-installer.mjs';

const installed = '1.8.4';
for (const range of ['^1.2.0', '~1.8.0', '>=1.0.0 <2.0.0', '2.x']) {
  console.log(installed, range, satisfiesVersion(installed, range));
}
console.log('1.8.4 vs 1.8.3:', compareVersion('1.8.4', '1.8.3'));
