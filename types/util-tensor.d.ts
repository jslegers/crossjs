/** Shape and tensor-layout helpers generated from TensorFlow.js (Apache-2.0). */
export type DataType = 'float32' | 'int32' | 'bool' | 'complex64' | 'string';
export type NumericDataType = 'float32' | 'int32' | 'bool' | 'complex64';
export type TypedArray = Float32Array | Int32Array | Uint8Array;
export type NestedArray<T = number> = T | NestedArray<T>[];

export declare function sizeFromShape(shape: number[]): number;
export declare function computeStrides(shape: number[]): number[];
export declare function locToIndex(locs: number[], rank: number, strides: number[]): number;
export declare function indexToLoc(index: number, rank: number, strides: number[]): number[];
export declare function inferFromImplicitShape(shape: number[], size: number): number[];
export declare function parseAxisParam(axis: number | number[] | null, shape: number[]): number[];
export declare function squeezeShape(shape: number[], axis?: number[]): { newShape: number[]; keptDims: number[] };
export declare function isScalarShape(shape: number[]): boolean;
export declare function assertShapesMatch(a: number[], b: number[], prefix?: string): void;
export declare function assertNonNegativeIntegerDimensions(shape: number[]): void;
export declare function sizeToSquarishShape(size: number): [number, number];
export declare function nearestDivisor(size: number, start: number): number;

export declare function inferDtype(values: unknown): DataType;
export declare function isValidDtype(dtype: string): dtype is DataType;
export declare function bytesPerElement(dtype: NumericDataType): number;
export declare function bytesFromStringArray(values: Uint8Array[] | null): number;
export declare function hasEncodingLoss(from: DataType, to: DataType): boolean;
export declare function getTypedArrayFromDType(dtype: NumericDataType, size: number): TypedArray;
export declare function getArrayFromDType(dtype: DataType, size: number): TypedArray | string[];
export declare function makeZerosTypedArray(size: number, dtype: DataType): TypedArray | string[];
export declare function makeOnesTypedArray(size: number, dtype: DataType): TypedArray | string[];
export declare function toNestedArray(shape: number[], values: ArrayLike<number>, isComplex?: boolean): NestedArray;

export declare function getBroadcastDims(inShape: number[], outShape: number[]): number[];
export declare function getReductionAxes(inShape: number[], outShape: number[]): number[];
export declare function assertAndGetBroadcastShape(a: number[], b: number[]): number[];

export declare function axesAreInnerMostDims(axes: number[], rank: number): boolean;
export declare function combineLocations(reducedLoc: number[], axisLoc: number[], axes: number[]): number[];
export declare function computeOutAndReduceShapes(shape: number[], axes: number[]): [number[], number[]];
export declare function expandShapeToKeepDim(shape: number[], axes: number[]): number[];
export declare function assertAxesAreInnerMostDims(message: string, axes: number[], rank: number): void;
export declare function getAxesPermutation(axes: number[], rank: number): number[] | null;
export declare function getUndoAxesPermutation(axes: number[]): number[];
export declare function getInnerMostAxes(count: number, rank: number): number[];

export declare function assertConcatShapes(shapes: number[][], axis: number): void;
export declare function computeConcatShape(shapes: number[][], axis: number): number[];

export declare const SELU_SCALE: number;
export declare const SELU_SCALEALPHA: number;

export declare function getReshaped(inputShape: number[], blockShape: number[], prod: number, batchToSpace?: boolean): number[];
export declare function getPermuted(reshapedRank: number, blockShapeRank: number, batchToSpace?: boolean): number[];
export declare function getReshapedPermuted(inputShape: number[], blockShape: number[], prod: number, batchToSpace?: boolean): number[];
export declare function getSliceBeginCoords(crops: number[][], blockShape: number): number[];
export declare function getSliceSize(uncroppedShape: number[], crops: number[][], blockShape: number): number[];
