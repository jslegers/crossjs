export interface FeatureStatus { feature: string; status: 'implemented' | 'planned' | 'out-of-scope'; domain?: string; }
export declare const registry: Readonly<Record<string, { domain: string; status: string; cjs?: string; esm?: string; globals?: readonly string[]; native?: string | string[]; installer?: string; root?: boolean }>>;
export declare function loadFeature(feature: string): Promise<any>;
export declare function loadFeatures(features: string[]): Promise<any[]>;
export declare function installFeature(feature: string, options?: { global?: any }): Promise<any>;
export declare function featureStatus(feature: string): FeatureStatus;
