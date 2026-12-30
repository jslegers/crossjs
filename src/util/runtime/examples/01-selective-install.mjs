import { install, capabilities } from '../../../../index.mjs';

// Install only the fallback features this application actually needs.
const result = install({
  features: ['es.array.at', 'es.object.hasOwn', 'node.events']
});

console.log('Installed features:', result);
console.log('Detected capabilities:', capabilities());
