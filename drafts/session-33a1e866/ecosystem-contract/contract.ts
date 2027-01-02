export type LayerId =
  | 'env'
  | 'compat'
  | 'foundation'
  | 'domain'
  | 'interoperability'
  | 'ecosystems';

export type LowerLayerMap = {
  env: never;
  compat: 'env';
  foundation: 'env' | 'compat';
  domain: 'env' | 'compat' | 'foundation';
  interoperability: 'env' | 'compat' | 'foundation' | 'domain';
  ecosystems:
    | 'env'
    | 'compat'
    | 'foundation'
    | 'domain'
    | 'interoperability';
};

export type NonEmpty<T> = readonly [T, ...T[]];

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type LayerContract = {
  [L in LayerId]: {
    owner: L;
    dependsOn: readonly LowerLayerMap[L][];
    sameLayerDependencies: readonly string[];
    usesShared: boolean;
  };
}[LayerId] | {
  owner: 'shared';
  dependsOn: readonly [];
  sameLayerDependencies: readonly [];
  usesShared: false;
};

export type ClaimStatus =
  | 'MUST_MATCH'
  | 'DOCUMENTED_DIFFERENCE'
  | 'CROSSJS_EXTENSION'
  | 'UNSUPPORTED'
  | 'UNVERIFIED';

export type ClaimSourceClass =
  | 'official-documentation'
  | 'upstream-source-observation'
  | 'differential-experiment'
  | 'independent-fixture'
  | 'crossjs-design-decision';

export type ClaimVerification =
  | 'not-tested'
  | 'reference-observed'
  | 'crossjs-tested'
  | 'differentially-verified'
  | 'blocked';

export type CompatibilityProfileStatus =
  | 'candidate'
  | 'draft'
  | 'implemented-subset'
  | 'deferred';

export type TargetKind =
  | 'library-api'
  | 'framework-api'
  | 'service-api';

export interface EcosystemProfile {
  schemaVersion: 1;
  id: string;
  name: string;
  kind: TargetKind;
  upstream: {
    homepage: string;
    apiReference: string;
    repository?: string;
  };
  baseline: {
    version: string;
    capturedAt: string;
    versionPolicy: string;
  };
  status: CompatibilityProfileStatus;
  scope: {
    included: NonEmpty<string>;
    excluded: readonly string[];
  };
  platforms: NonEmpty<PlatformProfile>;
  components: NonEmpty<ComponentContract>;
  claims: readonly BehaviorClaim[];
  implementation: ImplementationPlan;
}

export interface PlatformProfile {
  runtime: 'node' | 'browser' | 'worker' | 'native' | 'other';
  runtimeVersion: string;
  moduleFormat: 'cjs' | 'esm' | 'both' | 'not-applicable';
  os?: string;
  architecture?: string;
  provider?: string;
}

export interface ComponentContract {
  id: string;
  externalSurface: string;
  crossjsSurface?: string;
  layer: LayerContract;
  semanticOwner: string;
  boundary:
    | 'direct-facade'
    | 'adapter'
    | 'composition'
    | 'format-bridge';
  apiMappings?: readonly ApiMapping[];
  conversionCosts: readonly (
    | 'copy'
    | 'transfer'
    | 'materialize'
    | 'precision-loss'
  )[];
}

interface ApiMappingBase {
  upstreamSymbol: string;
  upstreamTypeReference: string;
  claimIds: NonEmpty<string>;
  conformanceCaseIds: NonEmpty<string>;
}

export type ApiMapping =
  | (ApiMappingBase & {
      mapping:
        | 'direct-facade'
        | 'adapter'
        | 'wrapper'
        | 'composition'
        | 'format-bridge';
      crossjsSymbol: string;
      crossjsTypeReference: string;
    })
  | (ApiMappingBase & {
      mapping: 'unsupported';
      reason: string;
    });

interface BehaviorClaimBase {
  id: string;
  topic:
    | 'api'
    | 'behavior'
    | 'semantics'
    | 'interoperability'
    | 'platform'
    | 'runtime'
    | 'lifecycle'
    | 'performance';
  statement: string;
  ownerComponent: string;
}

type ClaimObservationEvidence =
  | {
      verification: 'not-tested' | 'blocked';
      evidence: readonly EvidenceRef[];
      cases: readonly ConformanceCase[];
    }
  | {
      verification: 'reference-observed' | 'crossjs-tested' | 'differentially-verified';
      evidence: NonEmpty<EvidenceRef>;
      cases: NonEmpty<ConformanceCase>;
    };

export type BehaviorClaim =
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'MUST_MATCH';
      sourceClass: ClaimSourceClass;
    })
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'DOCUMENTED_DIFFERENCE';
      sourceClass: ClaimSourceClass;
      knownDifferences: NonEmpty<string>;
    })
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'CROSSJS_EXTENSION';
      sourceClass: 'crossjs-design-decision';
    })
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'UNSUPPORTED';
      sourceClass: ClaimSourceClass;
    })
  | (BehaviorClaimBase & {
      status: 'UNVERIFIED';
      sourceClass: ClaimSourceClass;
      verification: 'not-tested' | 'blocked';
      evidence: readonly EvidenceRef[];
      cases: readonly ConformanceCase[];
    });

export interface ConformanceCase {
  id: string;
  purpose: string;
  inputs: NonEmpty<FixtureRef>;
  calls: NonEmpty<InvocationStep>;
  expected: Observation;
  comparison: ComparisonPolicy;
}

export type InvocationStep =
  | {
      kind: 'construct';
      target: string;
      args: readonly CapturedValue[];
    }
  | {
      kind: 'call';
      target: string;
      member: string;
      args: readonly CapturedValue[];
      options?: Readonly<Record<string, CapturedValue>>;
    }
  | { kind: 'await'; target: string }
  | { kind: 'iterate'; target: string; limit?: number }
  | { kind: 'dispose'; target: string };

export type Observation =
  | {
      kind: 'return';
      value: CapturedValue;
      effects: readonly ObservableEffect[];
    }
  | {
      kind: 'throw';
      error: ErrorObservation;
      effects: readonly ObservableEffect[];
    };

export type CapturedValue =
  | { kind: 'json'; value: JsonValue }
  | { kind: 'fixture'; fixture: FixtureRef }
  | {
      kind: 'array';
      dtype: string;
      shape: readonly number[];
      strides?: readonly number[];
      offset?: number;
      values: FixtureRef;
    }
  | {
      kind: 'opaque';
      summary: string;
      evidence: EvidenceRef;
    };

export type ComparisonPolicy =
  | { kind: 'exact' }
  | {
      kind: 'numeric';
      absoluteTolerance: number;
      relativeTolerance: number;
    }
  | { kind: 'unordered'; stableKey: string }
  | { kind: 'custom'; checker: string; rationale: string };

export interface ObservableEffect {
  kind:
    | 'mutation'
    | 'ordering'
    | 'allocation'
    | 'copy'
    | 'transfer'
    | 'resource'
    | 'io'
    | 'warning';
  description: string;
  resultingFixture?: FixtureRef;
}

export interface ErrorObservation {
  name?: string;
  code?: string;
  messagePattern?: string;
  observableFields?: Readonly<Record<string, JsonValue>>;
}

export interface FixtureRef {
  id: string;
  uri: string;
  mediaType: string;
  digest: `sha256:${string}`;
}

export interface EvidenceRef {
  kind:
    | 'official-doc'
    | 'black-box-run'
    | 'reference-fixture'
    | 'crossjs-test'
    | 'design-decision'
    | 'source-review'
    | 'license-review'
    | 'benchmark';
  uri: string;
  observedAt: string;
  targetVersion: string;
  platform: PlatformProfile;
  reproduction: string;
  digest?: `sha256:${string}`;
}

export interface ReusedSource {
  upstream: string;
  versionOrCommit: string;
  sourceFiles: NonEmpty<string>;
  copiedFiles: NonEmpty<string>;
  licenseId: string;
  licenseEvidence: EvidenceRef;
  provenanceEvidence: EvidenceRef;
  noticeFiles: NonEmpty<string>;
  integrity: {
    source: `sha256:${string}`;
    copiedResult: `sha256:${string}`;
  };
  architecturalFit: string;
  layer: LayerId;
}

export type ImplementationPlan =
  | { mode: 'clean-room'; rationale: string }
  | {
      mode: 'licensed-source';
      reused: NonEmpty<ReusedSource>;
      rationale: string;
    }
  | {
      mode: 'hybrid';
      reused: NonEmpty<ReusedSource>;
      cleanRoomComponents: NonEmpty<string>;
      rationale: string;
    };
