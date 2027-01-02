function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });
  return Object.freeze(value);
}

export const profiles = deepFreeze({
  ecmascript: {
    id: 'ecmascript',
    layer: 'language',
    language: 'ECMAScript',
    syntaxBaseline: 'ES2022',
    syntaxTranspilation: false,
    featureRegistry: 'compatibility.json',
    test262Commit: '3bdf15a6e251c469fea90cc613486b84272785a7',
    testedNodeMajorVersions: [18, 20, 22, 24],
    testedNodeVersions: ['18.20.8', '20.20.2', '22.23.5', '24.22.3'],
    legacyFacade: {
      publicPrefix: './es/',
      sourceRoots: ['src/es/']
    },
    policy: 'Syntax and engine semantics are host-owned and are not polyfilled. Only explicitly registered built-in/library features are candidates for CrossJS shims.'
  },
  node: {
    id: 'node',
    layer: 'platform',
    platform: 'Node.js',
    minimumVersion: '18.0.0',
    testedMajorVersions: [18, 20, 22, 24],
    testedVersions: ['18.20.8', '20.20.2', '22.23.5', '24.22.3'],
    featureRegistry: 'compatibility.json',
    nativeSubpathMinimums: [
      { subpath: 'node:inspector/promises', minimumVersion: '19.0.0' },
      { subpath: 'node:sea', minimumVersion: '20.12.0' },
      { subpath: 'node:sqlite', minimumVersion: '22.5.0' }
    ],
    legacyFacade: {
      publicPrefix: './node/',
      sourceRoots: ['src/node/', 'src/env/node/']
    },
    policy: 'Node APIs preserve native host semantics where available. Browser and worker implementations are explicit capability subsets, not a second Node runtime.'
  },
  web: {
    id: 'web',
    layer: 'platform',
    platform: 'Web',
    testedEngines: ['chromium', 'firefox', 'webkit', 'edge'],
    browserHarness: { name: 'Playwright', version: '1.63.0' },
    wptCommit: '4378c3e713109490b461bad9999854726685d015',
    wptSuiteLock: 'conformance/suites.lock.json',
    featureRegistry: 'compatibility.json',
    minimumBrowserVersion: null,
    versionPolicy: 'Only the browser revisions bundled with the locked Playwright 1.63.0 release are verified. No evergreen minimum browser version is claimed.',
    legacyFacade: {
      publicPrefix: './web/',
      sourceRoots: ['src/web/']
    },
    policy: 'Web APIs are capability-oriented. Native delegation and CrossJS fallback behavior are reported separately; API presence is not a conformance claim.'
  }
});

const profileIds = Object.freeze(Object.keys(profiles));
const profileList = Object.freeze(profileIds.map(function (id) { return profiles[id]; }));

export function getCompatibilityProfile(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(profiles, id)
    ? profiles[id]
    : null;
}

export function listCompatibilityProfiles() {
  return Object.freeze(profileList.slice());
}

function parseVersion(value) {
  if (typeof value !== 'string') throw new TypeError('Version must be a semantic version string.');
  const match = /^(?:v)?(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-([0-9A-Za-z.-]+))?$/.exec(value);
  if (!match) throw new TypeError('Invalid semantic version: ' + value);
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: Boolean(match[4]),
    value: value.replace(/^v/, '')
  };
}

function compareVersions(left, right) {
  if (left.major !== right.major) return left.major < right.major ? -1 : 1;
  if (left.minor !== right.minor) return left.minor < right.minor ? -1 : 1;
  if (left.patch !== right.patch) return left.patch < right.patch ? -1 : 1;
  if (left.prerelease !== right.prerelease) return left.prerelease ? -1 : 1;
  return 0;
}

export function assessNodeVersion(version) {
  const parsed = parseVersion(version);
  const minimum = parseVersion(profiles.node.minimumVersion);
  const supported = compareVersions(parsed, minimum) >= 0;
  const verified = supported && profiles.node.testedMajorVersions.includes(parsed.major);
  return Object.freeze({
    profileId: 'node',
    version: parsed.value,
    minimumVersion: profiles.node.minimumVersion,
    supported: supported,
    verified: verified,
    status: !supported ? 'unsupported' : verified ? 'verified' : 'supported-unverified'
  });
}

export function supportsNodeSubpath(subpath, version) {
  if (typeof subpath !== 'string') throw new TypeError('Node subpath must be a string.');
  const gate = profiles.node.nativeSubpathMinimums.find(function (item) { return item.subpath === subpath; });
  if (!gate) return null;
  return compareVersions(parseVersion(version), parseVersion(gate.minimumVersion)) >= 0;
}

const compatibility = Object.freeze({
  profiles: profiles,
  getCompatibilityProfile: getCompatibilityProfile,
  listCompatibilityProfiles: listCompatibilityProfiles,
  assessNodeVersion: assessNodeVersion,
  supportsNodeSubpath: supportsNodeSubpath
});

export default compatibility;
