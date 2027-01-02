/**
 * CrossJS ecosystem contract refinement.
 *
 * DESIGN-ONLY proposal. Not imported by runtime code and not part of package
 * exports. Names and shapes require reconciliation with implementation,
 * tests, and the normative architecture before adoption.
 */

/* ------------------------------------------------------------------------- *
 * Cross-cutting foundation contracts (L2)
 * ------------------------------------------------------------------------- */

export type StorageLocation =
  | { readonly kind: 'host'; readonly buffer: ArrayBuffer }
  | { readonly kind: 'shared'; readonly buffer: SharedArrayBuffer }
  | {
      readonly kind: 'device';
      readonly provider: string;
      readonly deviceId: string;
      /** Opaque provider-owned allocation handle; never assume ArrayBuffer. */
      readonly handle: unknown;
    }
  | {
      readonly kind: 'remote';
      readonly provider: string;
      readonly resourceId: string;
      readonly uri?: string;
    };

export type OwnershipMode = 'owned' | 'borrowed' | 'shared' | 'transferred';

export interface ResourceLease {
  readonly id: string;
  readonly ownership: OwnershipMode;
  readonly released: boolean;
  /** Releases this lease; implementations should document idempotence. */
  release(): void | Promise<void>;
}

export interface BorrowedResource<T> {
  readonly value: T;
  /** The value must not be used after the lease is released. */
  readonly lease: ResourceLease;
}

export interface CancellationContext {
  readonly signal?: AbortSignal;
  readonly deadline?: number;
}

export interface ByteRange {
  readonly offset: number;
  readonly length: number;
}

export interface ByteRangeResult {
  readonly bytes: Uint8Array;
  readonly requested: ByteRange;
  readonly totalSize?: number;
  readonly etag?: string;
  readonly contentRange?: string;
}

export interface ByteStoreCapabilities {
  readonly rangeRead: boolean;
  readonly conditionalRead: boolean;
  readonly atomicWrite: boolean;
  readonly consistentListing: boolean;
  readonly list: boolean;
}

export interface AsyncByteStore {
  readonly id: string;
  readonly capabilities: ByteStoreCapabilities;
  get(key: string, context?: CancellationContext): Promise<Uint8Array | undefined>;
  readRange(
    key: string,
    range: ByteRange,
    context?: CancellationContext
  ): Promise<ByteRangeResult>;
  put(
    key: string,
    value: Uint8Array,
    options?: { readonly ifMatch?: string; readonly ifNoneMatch?: boolean },
    context?: CancellationContext
  ): Promise<{ readonly etag?: string }>;
  delete(key: string, context?: CancellationContext): Promise<boolean>;
  list?(
    prefix?: string,
    context?: CancellationContext
  ): AsyncIterable<string>;
}

/* ------------------------------------------------------------------------- *
 * Chunked scientific arrays (L3 semantics + L4 format metadata)
 * ------------------------------------------------------------------------- */

export interface ChunkGridDescriptor {
  readonly kind: string;
  readonly chunkShape?: readonly number[];
  readonly configuration: Readonly<Record<string, unknown>>;
}

export interface ArrayCodecDescriptor {
  readonly name: string;
  readonly configuration?: Readonly<Record<string, unknown>>;
  readonly input: 'array' | 'bytes';
  readonly output: 'array' | 'bytes';
}

export interface ChunkedArrayDescriptor {
  readonly format: string;
  readonly formatVersion: string;
  readonly shape: readonly number[];
  readonly dataType: string;
  readonly dimensionNames?: readonly (string | null)[];
  readonly fillValue?: unknown;
  readonly chunkGrid: ChunkGridDescriptor;
  readonly chunkKeyEncoding: {
    readonly name: string;
    readonly configuration?: Readonly<Record<string, unknown>>;
  };
  readonly codecs: readonly ArrayCodecDescriptor[];
  readonly extensions?: Readonly<Record<string, unknown>>;
}

export interface ChunkCoordinate {
  readonly indices: readonly number[];
}

export interface EncodedChunk {
  readonly bytes: Uint8Array;
  readonly codecPipeline: readonly ArrayCodecDescriptor[];
  readonly etag?: string;
  readonly lease?: ResourceLease;
}

export interface ChunkSource {
  readonly descriptor: ChunkedArrayDescriptor;
  readChunk(
    coordinate: ChunkCoordinate,
    context?: CancellationContext
  ): Promise<EncodedChunk | undefined>;
}

/* ------------------------------------------------------------------------- *
 * Labeled multidimensional arrays (L3)
 * ------------------------------------------------------------------------- */

export type DimensionName = string;

export interface CoordinateVariable<T = unknown> {
  readonly name: string;
  readonly dimensions: readonly DimensionName[];
  readonly values: unknown;
  readonly attributes?: Readonly<Record<string, unknown>>;
  readonly indexKind?: string;
}

export interface LabeledArray<TArray = unknown> {
  readonly name?: string;
  readonly data: TArray;
  readonly dimensions: readonly DimensionName[];
  readonly coordinates: Readonly<Record<string, CoordinateVariable>>;
  readonly attributes: Readonly<Record<string, unknown>>;
}

export interface LabeledDataset<TArray = unknown> {
  readonly variables: Readonly<Record<string, LabeledArray<TArray>>>;
  readonly coordinates: Readonly<Record<string, CoordinateVariable>>;
  readonly attributes: Readonly<Record<string, unknown>>;
}

export type AlignmentJoin =
  | 'exact'
  | 'inner'
  | 'outer'
  | 'left'
  | 'right';

export interface LabeledAlignmentOptions {
  readonly join: AlignmentJoin;
  readonly copy?: boolean;
}

/* ------------------------------------------------------------------------- *
 * Logical relational model (L3) and execution boundary (L0)
 * ------------------------------------------------------------------------- */

export interface LogicalType {
  readonly typeId: string;
  readonly nullable: boolean;
  readonly parameters?: Readonly<Record<string, unknown>>;
  readonly variation?: string;
}

export interface LogicalExpression {
  readonly kind: string;
  readonly type: LogicalType;
  readonly arguments?: readonly LogicalExpression[];
  readonly value?: unknown;
  readonly functionId?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface LogicalRelation {
  readonly kind: string;
  readonly schema: readonly {
    readonly name: string;
    readonly type: LogicalType;
  }[];
  readonly inputs?: readonly LogicalRelation[];
  readonly expressions?: readonly LogicalExpression[];
  readonly options?: Readonly<Record<string, unknown>>;
}

export interface LogicalQueryPlan {
  readonly version: 1;
  readonly root: LogicalRelation;
  readonly extensions?: readonly {
    readonly functionId: string;
    readonly signature: string;
    readonly semanticVersion: string;
  }[];
}

export type ExecutionTarget =
  | 'javascript'
  | 'wasm'
  | 'webgpu'
  | 'cuda'
  | 'native'
  | 'remote';

export interface ProviderCapabilities {
  readonly providerId: string;
  readonly executionTargets: readonly ExecutionTarget[];
  readonly acceptedStorageLocations: readonly StorageLocation['kind'][];
  readonly operations: readonly string[];
  readonly dataTypes?: readonly string[];
  readonly layouts?: readonly ('contiguous' | 'strided' | 'chunked' | 'columnar')[];
  readonly supportsCancellation: boolean;
  readonly supportsStreaming: boolean;
  readonly synchronization?: readonly string[];
}

export interface ExecutionRequirements {
  readonly operationIds: readonly string[];
  readonly inputLocations: readonly StorageLocation['kind'][];
  readonly outputLocations?: readonly StorageLocation['kind'][];
  readonly dataTypes?: readonly string[];
  readonly layouts?: readonly string[];
  readonly precision?: string;
  readonly deterministic?: boolean;
}

export interface ExecutionDiagnostics {
  readonly providerId: string;
  readonly executionTarget: ExecutionTarget;
  readonly partitions?: number;
  readonly rowsRead?: number;
  readonly rowsWritten?: number;
  readonly bytesRead?: number;
  readonly bytesWritten?: number;
  readonly bytesCopied?: number;
  readonly bytesTransferred?: number;
  readonly materializations?: number;
  readonly elapsedComputeNs?: number;
  readonly providerDetails?: Readonly<Record<string, unknown>>;
}

export interface ExecutionResult<T> {
  readonly value: T;
  readonly outputLocations: readonly StorageLocation['kind'][];
  readonly diagnostics: ExecutionDiagnostics;
  readonly resources?: readonly ResourceLease[];
}

export interface LogicalPlanExecutor {
  readonly capabilities: ProviderCapabilities;
  canExecute(requirements: ExecutionRequirements): boolean;
  execute<T>(
    plan: LogicalQueryPlan,
    requirements: ExecutionRequirements,
    context?: CancellationContext
  ): Promise<ExecutionResult<T>>;
}

/* ------------------------------------------------------------------------- *
 * Interoperability evidence (L5 profile governance)
 * ------------------------------------------------------------------------- */

export interface ConversionCost {
  readonly kind:
    | 'borrowed-view'
    | 'shared-view'
    | 'copy'
    | 'transfer'
    | 'materialization'
    | 'precision-loss'
    | 'metadata-loss';
  readonly bytes?: number;
  readonly reason?: string;
}

export interface InteroperabilityOutcome<T> {
  readonly value: T;
  readonly costs: readonly ConversionCost[];
  readonly warnings: readonly string[];
  readonly unsupported?: readonly string[];
}
