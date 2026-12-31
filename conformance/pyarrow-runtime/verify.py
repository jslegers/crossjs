"""Optional PyArrow runtime conformance for CrossJS Arrow interchange.

Run with: python conformance/pyarrow-runtime/verify.py
Requires PyArrow; CI installs it ephemerally.
"""
from __future__ import annotations

import base64
import json
import math
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NODE = r"""
import { createRequire } from 'node:module';
import { Table } from './src/util/table.mjs';
const require = createRequire(import.meta.url);
const { Table: CjsTable } = require('./src/util/table.cjs');
const input = JSON.parse(await new Promise((resolve, reject) => {
  let data = ''; process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => data += chunk);
  process.stdin.on('end', () => resolve(data));
  process.stdin.on('error', reject);
}));
const encodeColumn = value => ({
  ...value,
  buffers: value.buffers.map(buffer => buffer
    ? Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength).toString('base64')
    : null)
});
const decodeColumn = value => ({
  ...value,
  buffers: value.buffers.map(buffer => buffer === null
    ? null
    : Uint8Array.from(Buffer.from(buffer, 'base64')))
});
const makeTable = T => T.fromRows([
  { value: 1, label: 'alpha' },
  { value: null, label: null },
  { value: NaN, label: 'λ/geo' },
  { value: 4, label: 'omega' },
  { value: 5, label: 'beta' }
], { dtypes: { value: 'float32' } });
const encodeExport = (mode, T) => {
  const table = makeTable(T);
  if (mode === 'export') {
    const value = table.toArrowBuffers();
    return { fields: value.schema.fields, columns: value.columns.map(encodeColumn) };
  }
  if (mode === 'export-chunked') {
    const value = table.toArrowChunkedBuffers({ chunkSize: 2 });
    return {
      fields: value.schema.fields,
      columns: value.columns.map(column => ({
        ...column, chunks: column.chunks.map(encodeColumn)
      }))
    };
  }
  const value = table.toArrowRecordBatches({ batchSize: 2 });
  return {
    fields: value.schema.fields,
    rowCount: value.rowCount,
    batches: value.batches.map(batch => ({
      rowCount: batch.rowCount,
      columns: batch.columns.map(encodeColumn)
    }))
  };
};
const normalize = table => Object.fromEntries(table.names.map(name => [
  name, table.column(name).toArray().map(value => Number.isNaN(value) ? 'NaN' : value)
]));
const runImport = (mode, T) => {
  if (mode === 'import') {
    return normalize(T.fromArrowBuffers({
      format: 'crossjs.arrow-buffer-table', version: 1,
      rowCount: input.rowCount,
      schema: { fields: input.fields },
      columns: input.columns.map(decodeColumn)
    }));
  }
  if (mode === 'import-chunked') {
    return normalize(T.fromArrowChunkedBuffers({
      format: 'crossjs.arrow-chunked-table', version: 1,
      rowCount: input.rowCount,
      schema: { fields: input.fields },
      columns: input.columns.map(column => ({
        ...column, chunks: column.chunks.map(decodeColumn)
      }))
    }));
  }
  return normalize(T.fromArrowRecordBatches({
    format: 'crossjs.arrow-record-batches', version: 1,
    rowCount: input.rowCount,
    schema: { fields: input.fields },
    batches: input.batches.map(batch => ({
      rowCount: batch.rowCount,
      columns: batch.columns.map(decodeColumn)
    }))
  }));
};
if (input.mode.startsWith('export')) {
  process.stdout.write(JSON.stringify({
    esm: encodeExport(input.mode, Table),
    cjs: encodeExport(input.mode, CjsTable)
  }));
} else if (input.mode.startsWith('import')) {
  process.stdout.write(JSON.stringify({
    esm: runImport(input.mode, Table),
    cjs: runImport(input.mode, CjsTable)
  }));
} else throw new Error('unknown mode');
"""


def node(payload: dict) -> dict:
    completed = subprocess.run(
        ["node", "--input-type=module", "-e", NODE],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        cwd=ROOT,
        check=True,
    )
    return json.loads(completed.stdout)


def decode_buffers(entry: dict):
    import pyarrow as pa
    return [
        None if value is None else pa.py_buffer(base64.b64decode(value))
        for value in entry["buffers"]
    ]


def encode_buffer(buffer) -> str | None:
    return None if buffer is None else base64.b64encode(buffer).decode("ascii")


def arrow_type(pa, field: dict):
    type_info = field["type"]
    if type_info == {"name": "floatingpoint", "precision": "SINGLE"}:
        return pa.float32()
    if type_info == {"name": "utf8"}:
        return pa.string()
    raise TypeError(f"unsupported PyArrow conformance type: {type_info!r}")


def array_from_crossjs(pa, field: dict, entry: dict):
    return pa.Array.from_buffers(
        arrow_type(pa, field),
        entry["length"],
        decode_buffers(entry),
        null_count=entry.get("nullCount", 0),
        offset=entry.get("offset", 0),
    )


def column_descriptor(name: str, array) -> dict:
    return {
        "name": name,
        "length": len(array),
        "offset": array.offset,
        "nullCount": array.null_count,
        "buffers": [encode_buffer(buffer) for buffer in array.buffers()],
    }


def assert_values(actual, expected) -> None:
    assert len(actual) == len(expected), (actual, expected)
    for index, (left, right) in enumerate(zip(actual, expected)):
        if right == "NaN":
            assert left == "NaN" or (isinstance(left, float) and math.isnan(left)), (index, left)
        else:
            assert left == right, (index, left, right)


EXPECTED_VALUE = [1.0, None, "NaN", 4.0, 5.0]
EXPECTED_LABEL = ["alpha", None, "λ/geo", "omega", "beta"]


def check_crossjs_exports(pa, mode: str) -> None:
    exported = node({"mode": mode})
    for runtime in ("esm", "cjs"):
        fields = exported[runtime]["fields"]
        field_by_name = {field["name"]: field for field in fields}
        if mode == "export":
            columns = {column["name"]: column for column in exported[runtime]["columns"]}
            arrays = {
                name: array_from_crossjs(pa, field_by_name[name], columns[name])
                for name in ("value", "label")
            }
        elif mode == "export-chunked":
            columns = {column["name"]: column for column in exported[runtime]["columns"]}
            arrays = {
                name: pa.chunked_array([
                    array_from_crossjs(pa, field_by_name[name], chunk)
                    for chunk in columns[name]["chunks"]
                ], type=arrow_type(pa, field_by_name[name]))
                for name in ("value", "label")
            }
            assert arrays["value"].num_chunks == 3
            assert arrays["label"].num_chunks == 3
        else:
            schema = pa.schema([
                pa.field(field["name"], arrow_type(pa, field),
                         nullable=field.get("nullable", True))
                for field in fields
            ])
            batches = []
            for batch in exported[runtime]["batches"]:
                arrays = [
                    array_from_crossjs(pa, field, entry)
                    for field, entry in zip(fields, batch["columns"])
                ]
                batches.append(pa.RecordBatch.from_arrays(arrays, schema=schema))
            assert [batch.num_rows for batch in batches] == [2, 2, 1]
            table = pa.Table.from_batches(batches, schema=schema)
            arrays = {name: table.column(name) for name in ("value", "label")}
            assert table.num_rows == 5

        assert_values(arrays["value"].to_pylist(), EXPECTED_VALUE)
        assert_values(arrays["label"].to_pylist(), EXPECTED_LABEL)
        if mode == "export":
            numeric = arrays["value"]
            assert numeric.null_count == 1
            assert math.isnan(numeric[2].as_py())


def pyarrow_source_arrays(pa):
    numeric = pa.array(
        [99.0, 1.0, None, float("nan"), 4.0, 5.0, 99.0], type=pa.float32()
    ).slice(1, 5)
    strings = pa.array(
        ["skip", "alpha", None, "λ/geo", "omega", "beta", "skip"], type=pa.string()
    ).slice(1, 5)
    assert numeric.offset == strings.offset == 1
    return numeric, strings


def pyarrow_fields():
    return [
        {"name": "value", "nullable": True,
         "type": {"name": "floatingpoint", "precision": "SINGLE"}},
        {"name": "label", "nullable": True, "type": {"name": "utf8"}},
    ]


def check_pyarrow_imports(pa, mode: str) -> None:
    numeric, strings = pyarrow_source_arrays(pa)
    fields = pyarrow_fields()
    arrays = [numeric, strings]
    if mode == "import":
        columns = [column_descriptor(name, array)
                   for name, array in zip(("value", "label"), arrays)]
        payload = {
            "mode": mode, "rowCount": 5, "fields": fields, "columns": columns
        }
    elif mode == "import-chunked":
        columns = []
        for name, array in zip(("value", "label"), arrays):
            chunks = [array.slice(0, 2), array.slice(2, 3)]
            columns.append({
                "name": name, "length": len(array), "nullCount": array.null_count,
                "chunks": [column_descriptor(name, chunk) for chunk in chunks],
            })
        payload = {
            "mode": mode, "rowCount": 5, "fields": fields, "columns": columns
        }
    else:
        batches = []
        for start, length in ((0, 2), (2, 3)):
            batch_arrays = [array.slice(start, length) for array in arrays]
            batches.append({
                "rowCount": length,
                "columns": [
                    column_descriptor(name, array)
                    for name, array in zip(("value", "label"), batch_arrays)
                ],
            })
        payload = {
            "mode": mode, "rowCount": 5, "fields": fields, "batches": batches
        }

    imported = node(payload)
    expected = {"value": EXPECTED_VALUE, "label": EXPECTED_LABEL}
    for runtime in ("esm", "cjs"):
        assert_values(imported[runtime]["value"], expected["value"])
        assert_values(imported[runtime]["label"], expected["label"])


def main() -> None:
    import pyarrow as pa

    print(f"PyArrow {pa.__version__}: validating CrossJS ESM/CommonJS primitive exports")
    check_crossjs_exports(pa, "export")
    print("PyArrow: validating CrossJS chunked-array exports")
    check_crossjs_exports(pa, "export-chunked")
    print("PyArrow: validating CrossJS record-batch exports")
    check_crossjs_exports(pa, "export-batches")
    print("PyArrow: validating sliced primitive imports with non-zero offsets")
    check_pyarrow_imports(pa, "import")
    print("PyArrow: validating chunked-array imports")
    check_pyarrow_imports(pa, "import-chunked")
    print("PyArrow: validating record-batch imports")
    check_pyarrow_imports(pa, "import-batches")
    print("PyArrow runtime conformance: PASS")


if __name__ == "__main__":
    main()
