/**
 * Neutral schema for Earth ecosystem compatibility profiles.
 * Design-only declarations; no vendor SDK dependency or adapter implementation.
 */
export type EarthAdapterEcosystem = 'cesiumjs' | 'luciad-ria' | 'luciad-lightspeed' | 'luciad-fusion';
export type EarthAdapterEvidenceStage =
  | 'public-documentation'
  | 'black-box-observation'
  | 'contract-mapping'
  | 'conformance-tested'
  | 'implemented';
export type EarthAdapterReadiness = 'candidate' | 'partial' | 'verified' | 'not-assessed' | 'out-of-scope';
export type EarthAdapterCapability =
  | 'crs-and-transformations'
  | 'geometry-and-features'
  | 'raster-and-imagery'
  | 'elevation-and-terrain'
  | 'tile-matrices-and-lod'
  | 'scene-tiles-and-3d-content'
  | 'point-clouds'
  | 'camera-and-view'
  | 'scene-and-layer-composition'
  | 'metadata-and-catalogues'
  | 'service-discovery'
  | 'server-processing-and-administration';
export interface EarthAdapterEvidence {
  readonly uri: string;
  readonly title: string;
  readonly productVersion: string;
  readonly accessedOn: string;
  readonly evidenceStage: EarthAdapterEvidenceStage;
}
export interface EarthAdapterCapabilityMapping {
  readonly capability: EarthAdapterCapability;
  readonly earthContracts: readonly string[];
  readonly readiness: EarthAdapterReadiness;
  readonly evidence: readonly EarthAdapterEvidence[];
  readonly notes?: readonly string[];
  readonly knownGaps?: readonly string[];
}
export interface EarthEcosystemAdapterProfile {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly ecosystem: EarthAdapterEcosystem;
  readonly productVersion: string;
  readonly profileStatus: 'draft';
  readonly implementationPolicy: 'license-permitted-reference' | 'clean-room-public-api-only';
  readonly scopePriority: 'shared-client-capabilities' | 'shared-data-delivery';
  readonly mappings: readonly EarthAdapterCapabilityMapping[];
  readonly exclusions: readonly string[];
  readonly compatibilityClaim: 'none';
}
export interface EarthAdapterConformanceCase {
  readonly id: string;
  readonly title: string;
  readonly status: 'planned' | 'observed' | 'passed' | 'failed';
  readonly participatingEcosystems: readonly EarthAdapterEcosystem[];
  readonly intent: string;
}
export interface EarthAdapterSharedMapping {
  readonly id: string;
  readonly standard: string;
  readonly standardVersion: string;
  readonly status: 'draft';
  readonly compatibilityClaim: 'none';
  readonly participatingEcosystems: readonly EarthAdapterEcosystem[];
  readonly earthContracts: readonly string[];
  readonly semantics: readonly {
    readonly sourceConcept: string;
    readonly targetContract: string;
    readonly mapping: string;
  }[];
  readonly conformancePlan: readonly EarthAdapterConformanceCase[];
  readonly knownGaps: readonly {
    readonly id: string;
    readonly topic: string;
    readonly reason: string;
  }[];
  readonly evidence: readonly EarthAdapterEvidence[];
}
export interface EarthEcosystemAdapterProfileSet {
  readonly schemaVersion: 1;
  readonly id: 'EARTH-ECOSYSTEM-ADAPTER-PROFILES-001';
  readonly status: 'draft';
  readonly profiles: readonly EarthEcosystemAdapterProfile[];
  readonly sharedMappings: readonly EarthAdapterSharedMapping[];
}
