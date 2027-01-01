export interface EllipsoidDefinition {
  name?: string;
  semiMajorAxis: number;
  inverseFlattening: number;
}
export interface Ellipsoid extends Required<EllipsoidDefinition> {
  semiMinorAxis: number;
  flattening: number;
  eccentricitySquared: number;
  secondEccentricitySquared: number;
}
export interface GeographicCRS {
  readonly type: 'GeographicCRS';
  readonly name: string;
  readonly authority: string | null;
  readonly code: string | null;
  readonly datum: string;
  readonly ellipsoid: Ellipsoid;
  readonly angularUnit: 'degree' | 'radian';
  readonly axisOrder: string;
}
export interface GeocentricCRS {
  readonly type: 'GeocentricCRS';
  readonly name: string;
  readonly authority: string | null;
  readonly code: string | null;
  readonly datum: string;
  readonly ellipsoid: Ellipsoid;
  readonly linearUnit: string;
  readonly axisOrder: string;
}
export type CoordinateReferenceSystem = GeographicCRS | GeocentricCRS;
export interface WKTNode { type: string; args: Array<string | number | WKTNode>; }
export declare const ELLIPSOIDS: Readonly<Record<'WGS84' | 'GRS80' | 'AIRY1830', Ellipsoid>>;
export declare const CRS: Readonly<{
  WGS84: GeographicCRS;
  WGS84_3D: GeographicCRS;
  WGS84_GEOCENTRIC: GeocentricCRS;
}>;
export declare function createEllipsoid(options: EllipsoidDefinition): Ellipsoid;
export declare function createGeographicCRS(options?: { name?: string; authority?: string; code?: string | number; datum?: string; ellipsoid?: string | EllipsoidDefinition; unit?: 'degree' | 'radian'; axisOrder?: string }): GeographicCRS;
export declare function createGeocentricCRS(options?: { name?: string; authority?: string; code?: string | number; datum?: string; ellipsoid?: string | EllipsoidDefinition; linearUnit?: string; axisOrder?: string }): GeocentricCRS;
export declare function geodeticToGeocentric(coordinate: [longitude: number, latitude: number, height?: number], options?: { ellipsoid?: string | EllipsoidDefinition; unit?: 'degree' | 'radian' }): [x: number, y: number, z: number];
export declare function geocentricToGeodetic(coordinate: [x: number, y: number, z: number], options?: { ellipsoid?: string | EllipsoidDefinition; unit?: 'degree' | 'radian' }): [longitude: number, latitude: number, height: number];
export declare function parseWKT(input: string): WKTNode;
export declare function serializeWKT(ast: WKTNode, options?: { delimiter?: 'brackets' | 'parentheses' }): string;
export declare function transformCoordinates(coordinate: number[], source: CoordinateReferenceSystem, target: CoordinateReferenceSystem, options?: object): number[];

export type ProjectionMethod = 'mercator' | 'transverse-mercator' | 'equirectangular';
export interface ProjectionParameters {
  centralMeridian?: number; latitudeOfOrigin?: number; scaleFactor?: number;
  falseEasting?: number; falseNorthing?: number; standardParallel?: number;
}
export interface Projection {
  readonly type: 'Projection'; readonly name: string; readonly method: ProjectionMethod;
  readonly ellipsoid: Ellipsoid; readonly parameters: Readonly<Required<ProjectionParameters>>;
  forward(coordinate: number[]): number[]; inverse(coordinate: number[]): number[];
  project(coordinate: number[]): number[]; unproject(coordinate: number[]): number[];
}
export interface TransformPipelineStep {
  readonly name: string;
  forward(coordinate: number[]): number[];
  inverse(coordinate: number[]): number[];
}
export interface TransformPipeline {
  readonly type: 'CoordinateTransformPipeline';
  readonly steps: ReadonlyArray<TransformPipelineStep>;
  forward(coordinate: number[]): number[]; inverse(coordinate: number[]): number[];
}
export declare function createProjection(options: {
  name?: string; method?: ProjectionMethod; ellipsoid?: string | EllipsoidDefinition;
  parameters?: ProjectionParameters; centralMeridian?: number; latitudeOfOrigin?: number;
  scaleFactor?: number; falseEasting?: number; falseNorthing?: number;
  standardParallel?: number; angularUnit?: 'degree' | 'radian';
}): Projection;
export declare function createUTMProjection(zone: number, options?: { hemisphere?: 'north' | 'south'; ellipsoid?: string | EllipsoidDefinition }): Projection;
export type CoordinateTransform = (coordinate: number[]) => number[];
export type TransformPipelineStepInput = {
  name?: string;
  method?: string;
  forward?: CoordinateTransform;
  inverse?: CoordinateTransform;
  project?: CoordinateTransform;
  unproject?: CoordinateTransform;
} & ({ forward: CoordinateTransform } | { project: CoordinateTransform })
  & ({ inverse: CoordinateTransform } | { unproject: CoordinateTransform });
export declare function createTransformPipeline(steps: [TransformPipelineStepInput, ...TransformPipelineStepInput[]]): TransformPipeline;
export declare function transformWithPipeline(coordinate: number[], pipeline: TransformPipeline, options?: { direction?: 'forward' | 'inverse' }): number[];
