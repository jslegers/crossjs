# Tensor interoperability conformance fixtures

The checked-in `reference-fixtures.json` captures CPU tensor metadata and logical values produced independently by NumPy and PyTorch. It covers contiguous arrays, transposes, stepped slices, non-zero storage offsets, zero-stride broadcasts, scalars and empty tensors. NumPy negative-stride views are supported by `NDArray` and covered by the conformance suite.

The fixture was generated with NumPy `2.3.5` and PyTorch `2.10.0+cpu`. Regenerate it with:

```sh
python conformance/tensor-interchange/generate-reference-fixtures.py
python conformance/tensor-interchange/generate-reference-fixtures.py --check
```

The Python packages are needed only to regenerate or independently verify the reference data. CrossJS's Node conformance tests consume the checked-in JSON and do not install or import NumPy or PyTorch. This keeps both frameworks optional and avoids turning a reference test into a runtime dependency.

Strides and offsets in the fixture are measured in elements, matching NumPy's `strides / itemsize` and PyTorch's `stride() / storage_offset()` conventions. The tensor interchange descriptor additionally expresses byte strides and byte offset. A fixture case marked unsupported is expected to fail explicitly; it must never be silently flattened or reinterpreted.

The optional Transformers.js adapter is tested separately. CrossJS maps the CPU `type` / `data` / `dims` surface without importing the package. The mock-based contract tests always run; `test/util/ml-transformersjs-runtime.test.mjs` additionally exercises the real exported `Tensor` constructor when `@huggingface/transformers` is installed, and skips cleanly when it is absent. To run that integration locally, install the optional package in the development environment and run:\n\n```sh\nnode --test test/util/ml-transformersjs-runtime.test.mjs\n```\n\nIt intentionally rejects non-CPU locations and requires materialization for non-contiguous exports unless the caller requests `copy: false`, in which case the adapter rejects the request.

The optional real-runtime suite additionally checks int32 import/export, scalar ([]) and empty ([0, 2]) shapes, and rejects typed-array storage whose actual element type contradicts the declared Transformers.js dtype. Plain JavaScript arrays remain eligible for conversion to the declared CrossJS dtype. Real-runtime and mock conformance cover the directly mapped numeric typed-array dtypes `float64`, `float32`, `int32`, `uint32`, `int16`, `uint16`, `int8` and `uint8`. `uint8clamped` is not treated as a Transformers.js dtype alias. BigInt typed arrays and other typed-array classes without an explicit CrossJS dtype mapping are rejected rather than coerced or reinterpreted. These checks do not imply support for every Transformers.js dtype or device location; the adapter remains limited to dtype mappings supported by CrossJS numeric storage and CPU-resident typed-array data.

The optional PyArrow runtime check validates CrossJS primitive, chunked-array and record-batch interchange against Python's Apache Arrow implementation. It exercises ESM and CommonJS exports and imports, including null versus valid NaN, UTF-8 values, multiple chunks/batches and sliced input buffers with non-zero offsets. Run it with `python conformance/pyarrow-runtime/verify.py` in an environment with PyArrow installed. CI installs a pinned PyArrow version ephemerally; it is not a CrossJS runtime dependency.
