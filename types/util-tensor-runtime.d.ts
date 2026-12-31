import type { NDArray } from './util.d.ts';

export type NestedNumberArray = number | NestedNumberArray[];
export type TensorInput = NestedNumberArray | ArrayLike<number> | NDArray | Tensor;
export interface TensorInterchangeLayout {
  readonly memoryDomain: 'host' | 'shared';
  readonly ownership: 'owned' | 'borrowed' | 'shared';
  readonly contiguous: boolean;
  readonly byteOffset: number;
  readonly byteStrides: readonly number[];
}
export interface TransformersJSTensorLike {
  readonly type: string;
  readonly data: ArrayLike<number | bigint>;
  readonly dims: readonly number[];
  readonly location?: string;
}
export interface TransformersJSTensorConstructor {
  new (type: string, data: ArrayLike<number | bigint>, dims: number[]): unknown;
}
export interface TensorTransferDescriptor {
  readonly type: 'crossjs.tensor';
  readonly version: 1;
  readonly dtype: string;
  readonly shape: readonly number[];
  readonly strides: readonly number[];
  readonly offset: number;
  readonly 'readonly': boolean;
  readonly layout?: TensorInterchangeLayout;
  readonly storage: {
    readonly type: 'crossjs.numeric-storage';
    readonly version: 1;
    readonly dtype: string;
    readonly buffer: ArrayBufferLike;
    readonly byteOffset: number;
    readonly length: number;
  };
}
export type TensorInterchangeDescriptor = TensorTransferDescriptor & { readonly layout: TensorInterchangeLayout };
/** ML-oriented CPU tensor facade sharing NDArray and NumericStorage memory. */
export declare class Tensor {
  constructor(data: TensorInput, shape?: number[], options?: { dtype?: string; copy?: boolean });
  static from(data: TensorInput, shape?: number[], options?: { dtype?: string; copy?: boolean }): Tensor;
  static zeros(shape: number[], options?: { dtype?: string }): Tensor;
  static ones(shape: number[], options?: { dtype?: string }): Tensor;
  static fromTransferable(value: TensorTransferDescriptor): Tensor;
  static fromTransformersJS(value: TransformersJSTensorLike, options?: { copy?: boolean }): Tensor;
  static fromInterchange(value: TensorInterchangeDescriptor): Tensor;
  readonly shape: readonly number[];
  readonly strides: readonly number[];
  readonly offset: number;
  readonly readonly: boolean;
  readonly dtype: string;
  readonly size: number;
  readonly rank: number;
  readonly data: ArrayLike<number>;
  readonly storage: unknown;
  readonly device: 'cpu';
  get(...indices: number[]): number;
  set(value: number, ...indices: number[]): this;
  toArray(): NestedNumberArray;
  toNDArray(options?: { copy?: boolean }): NDArray;
  copy(): Tensor;
  reshape(shape: number[]): Tensor;
  transpose(axes?: number[]): Tensor;
  slice(axis: number, start?: number, end?: number, step?: number): Tensor;
  broadcastTo(shape: number[]): Tensor;
  map(callback: (value: number, index: number) => number, options?: { dtype?: string }): Tensor;
  sum(): number; sum(axis: number, options?: { keepdims?: boolean }): Tensor;
  mean(): number; mean(axis: number, options?: { keepdims?: boolean }): Tensor;
  min(): number; min(axis: number, options?: { keepdims?: boolean }): Tensor;
  max(): number; max(axis: number, options?: { keepdims?: boolean }): Tensor;
  add(other: number | Tensor): Tensor;
  subtract(other: number | Tensor): Tensor;
  multiply(other: number | Tensor): Tensor;
  divide(other: number | Tensor): Tensor;
  matmul(other: Tensor): Tensor;
  toTransformersJS(TensorConstructor: TransformersJSTensorConstructor, options?: { copy?: boolean }): unknown;
  toTransferable(options?: { copy?: boolean }): { descriptor: TensorTransferDescriptor; transferList: ArrayBuffer[] };
  toInterchange(options?: { copy?: boolean }): { descriptor: TensorInterchangeDescriptor; transferList: ArrayBuffer[] };
}
