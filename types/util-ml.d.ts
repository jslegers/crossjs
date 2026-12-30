/** Numeric helpers generated from Transformers.js (Apache-2.0). */
type Numbers = number[] | Float32Array | Float64Array;
type TypedNumbers = Float32Array | Float64Array | Int8Array | Uint8Array | Uint8ClampedArray | Int16Array | Uint16Array | Int32Array | Uint32Array;
type AnyNumbers = number[] | TypedNumbers;

/** Use floating-point input: integer arrays truncate the result. */
export declare function softmax<T extends Numbers>(values: T): T;
export declare function log_softmax<T extends Numbers>(values: T): T;
export declare function dot(a: ArrayLike<number>, b: ArrayLike<number>): number;
export declare function cos_sim(a: Numbers, b: Numbers): number;
/** Returns [value, index]. Throws on an empty array. */
export declare function min(values: AnyNumbers): [number, number];
export declare function max(values: AnyNumbers): [number, number];
export declare function round(value: number, decimals: number): number;
export declare function bankers_round(value: number): number;
/** Typed arrays only: plain arrays would be sorted as strings. */
export declare function medianFilter<T extends TypedNumbers>(data: T, windowSize: number): T;
export declare function dynamic_time_warping(costs: number[][]): [number[], number[]];
export declare function uint16_to_float32(values: Uint16Array): Float32Array;
/** Bilinear resize of channel-first image data. */
export declare function interpolate_data<T extends AnyNumbers>(input: T, shape: [number, number, number], size: [number, number]): T;
export declare function permute_data<T extends AnyNumbers>(data: T, dims: number[], axes: number[]): [T, number[]];

export declare class FFT {
  constructor(length: number);
  readonly fft_length: number;
  readonly isPowerOfTwo: boolean;
  /** Required length of the output buffer. */
  readonly outputBufferSize: number;
  /** Interleaved [re, im, ...] complex input and output. */
  transform(out: Float64Array, input: Float64Array): void;
  /** Real input; interleaved complex output. */
  realTransform(out: Float64Array, input: Float64Array): void;
}

/** Python-compatible seeded generator (MT19937). Not for cryptography. */
export declare class Random {
  constructor(seed?: number);
  seed(seed?: number): void;
  random(): number;
  gauss(mu?: number, sigma?: number): number;
  shuffle<T>(values: T[]): void;
  /** Picks one item by weight. */
  choices<T>(population: T[], weights: ArrayLike<number>): T;
}

export declare function hanning(length: number): Float64Array;
export declare function hamming(length: number): Float64Array;
export declare function window_function(windowLength: number, name: 'boxcar' | 'hann' | 'hann_window' | 'hamming' | 'povey', options?: { periodic?: boolean; frame_length?: number | null; center?: boolean }): Float64Array;
export declare function mel_filter_bank(frequencyBins: number, melFilters: number, minFrequency: number, maxFrequency: number, samplingRate: number, norm?: 'slaney' | null, melScale?: string, triangularizeInMelSpace?: boolean): number[][];

export * from './util-tensor.d.ts';


/** Lightweight vector distances and regression metrics. */
export declare function euclideanDistance(a:ArrayLike<number>,b:ArrayLike<number>):number;
export declare function manhattanDistance(a:ArrayLike<number>,b:ArrayLike<number>):number;
export declare function chebyshevDistance(a:ArrayLike<number>,b:ArrayLike<number>):number;
export declare function minkowskiDistance(a:ArrayLike<number>,b:ArrayLike<number>,p?:number):number;
export declare function hammingDistance<T>(a:ArrayLike<T>,b:ArrayLike<T>):number;
export declare function cosineSimilarity(a:ArrayLike<number>,b:ArrayLike<number>):number;
export declare function pearsonCorrelation(a:ArrayLike<number>,b:ArrayLike<number>):number|null;
export declare function meanAbsoluteError(actual:ArrayLike<number>,predicted:ArrayLike<number>):number|null;
export declare function meanSquaredError(actual:ArrayLike<number>,predicted:ArrayLike<number>):number|null;
export declare function rootMeanSquaredError(actual:ArrayLike<number>,predicted:ArrayLike<number>):number|null;
export declare function rSquared(actual:ArrayLike<number>,predicted:ArrayLike<number>):number|null;
export declare function distanceMatrix(vectors:Iterable<ArrayLike<number>>,distance?:(a:ArrayLike<number>,b:ArrayLike<number>)=>number):number[][];
