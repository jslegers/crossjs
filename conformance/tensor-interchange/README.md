# Tensor interoperability conformance fixtures

The checked-in `reference-fixtures.json` captures CPU tensor metadata and logical values produced independently by NumPy and PyTorch. It covers contiguous arrays, transposes, stepped slices, non-zero storage offsets, zero-stride broadcasts, scalars and empty tensors. NumPy's negative-stride view is retained as an explicit unsupported case because CrossJS currently rejects negative strides.

The fixture was generated with NumPy `2.3.5` and PyTorch `2.10.0+cpu`. Regenerate it with:

```sh
python conformance/tensor-interchange/generate-reference-fixtures.py
python conformance/tensor-interchange/generate-reference-fixtures.py --check
```

The Python packages are needed only to regenerate or independently verify the reference data. CrossJS's Node conformance tests consume the checked-in JSON and do not install or import NumPy or PyTorch. This keeps both frameworks optional and avoids turning a reference test into a runtime dependency.

Strides and offsets in the fixture are measured in elements, matching NumPy's `strides / itemsize` and PyTorch's `stride() / storage_offset()` conventions. The tensor interchange descriptor additionally expresses byte strides and byte offset. A fixture case marked unsupported is expected to fail explicitly; it must never be silently flattened or reinterpreted.

The optional Transformers.js adapter is tested separately. CrossJS maps the documented CPU `type` / `data` / `dims` surface without importing the package; the runtime integration test is activated only when `@huggingface/transformers` is installed. It intentionally rejects non-CPU locations and requires materialization for non-contiguous exports unless the caller requests `copy: false`, in which case the adapter rejects the request.
