export type CompatibilityProfileId = 'ecmascript' | 'node' | 'web';
export type CompatibilityLayer = 'language' | 'platform';

export interface LegacyCompatibilityFacade {
  readonly publicPrefix: string;
  readonly sourceRoots: readonly string[];
}

export interface ECMAScriptCompatibilityProfile {
  readonly id: 'ecmascript';
  readonly layer: 'language';
  readonly language: 'ECMAScript';
  readonly syntaxBaseline: 'ES2022';
  readonly syntaxTranspilation: false;
  readonly featureRegistry: 'compatibility.json';
  readonly test262Commit: string;
  readonly testedNodeMajorVersions: readonly number[];
  readonly testedNodeVersions: readonly string[];
  readonly legacyFacade: LegacyCompatibilityFacade;
  readonly policy: string;
}

export interface NodeNativeSubpathMinimum {
  readonly subpath: string;
  readonly minimumVersion: string;
}

export interface NodeCompatibilityProfile {
  readonly id: 'node';
  readonly layer: 'platform';
  readonly platform: 'Node.js';
  readonly minimumVersion: string;
  readonly testedMajorVersions: readonly number[];
  readonly testedVersions: readonly string[];
  readonly featureRegistry: 'compatibility.json';
  readonly nativeSubpathMinimums: readonly NodeNativeSubpathMinimum[];
  readonly legacyFacade: LegacyCompatibilityFacade;
  readonly policy: string;
}

export interface WebCompatibilityProfile {
  readonly id: 'web';
  readonly layer: 'platform';
  readonly platform: 'Web';
  readonly testedEngines: readonly ('chromium' | 'firefox' | 'webkit' | 'edge')[];
  readonly browserHarness: {
    readonly name: 'Playwright';
    readonly version: string;
  };
  readonly wptCommit: string;
  readonly wptSuiteLock: 'conformance/suites.lock.json';
  readonly featureRegistry: 'compatibility.json';
  readonly minimumBrowserVersion: null;
  readonly versionPolicy: string;
  readonly legacyFacade: LegacyCompatibilityFacade;
  readonly policy: string;
}

export type CompatibilityProfile =
  | ECMAScriptCompatibilityProfile
  | NodeCompatibilityProfile
  | WebCompatibilityProfile;

export interface CompatibilityProfiles {
  readonly ecmascript: ECMAScriptCompatibilityProfile;
  readonly node: NodeCompatibilityProfile;
  readonly web: WebCompatibilityProfile;
}

export interface NodeVersionAssessment {
  readonly profileId: 'node';
  readonly version: string;
  readonly minimumVersion: string;
  readonly supported: boolean;
  readonly verified: boolean;
  readonly status: 'unsupported' | 'supported-unverified' | 'verified';
}

export interface CompatibilityRegistry {
  readonly profiles: CompatibilityProfiles;
  getCompatibilityProfile(id: string): CompatibilityProfile | null;
  listCompatibilityProfiles(): readonly CompatibilityProfile[];
  assessNodeVersion(version: string): NodeVersionAssessment;
  supportsNodeSubpath(subpath: string, version: string): boolean | null;
}

export declare const profiles: CompatibilityProfiles;
export declare function getCompatibilityProfile(id: string): CompatibilityProfile | null;
export declare function listCompatibilityProfiles(): readonly CompatibilityProfile[];
export declare function assessNodeVersion(version: string): NodeVersionAssessment;
export declare function supportsNodeSubpath(subpath: string, version: string): boolean | null;

declare const compatibility: CompatibilityRegistry;
export default compatibility;
