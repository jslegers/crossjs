"""Optional PyArrow runtime conformance for CrossJS primitive Arrow buffers.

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
const encode = value => ({
  ...value,
  buffers: value.buffers.map(buffer => buffer
    ? Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength).toString('base64')
    : null)
});
const decode = entry => ({
  ...entry,
  buffers: entry.buffers.map(value => value === null
    ? null
    : Uint8Array.from(Buffer.from(value, 'base64')))
});
if (input.mode === 'export') {
  const output = {};
  for (const [name, T] of [['esm', Table], ['cjs', CjsTable]]) {
    const table = T.fromRows([
      { value: 1, label: 'alpha' },
      { value: null, label: null },
      { value: NaN, label: 'λ/geo' },
      { value: 4, label: 'omega' }
    ], { dtypes: { value: 'float32' } });
    const descriptor = table.toArrowBuffers();
    output[name] = {
      fields: descriptor.schema.fields,
      columns: descriptor.columns.map(encode)
    };
  }
  process.stdout.write(JSON.stringify(output));
} else if (input.mode === 'import') {
  const descriptor = {
    format: 'crossjs.arrow-buffer-table', version: 1,
    rowCount: input.rowCount,
    schema: { fields: input.fields },
    columns: input.columns.map(decode)
  };
  const output = {};
  for (const [name, T] of [['esm', Table], ['cjs', CjsTable]]) {
    const table = T.fromArrowBuffers(descriptor);
    output[name] = {};
    for (const column of table.names) {
      output[name][column] = table.column(column).toArray()
        .map(value => Number.isNaN(value) ? 'NaN' : value);
    }
  }
  process.stdout.write(JSON.stringify(output));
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


def check_crossjs_exports(pa) -> None:
    exported = node({"mode": "export"})
    for runtime in ("esm", "cjs"):
        fields = {field["name"]: field for field in exported[runtime]["fields"]}
        columns = {column["name"]: column for column in exported[runtime]["columns"]}

        numeric = columns["value"]
        assert fields["value"]["type"] == {
            "name": "floatingpoint", "precision": "SINGLE"
        }
        array = pa.Array.from_buffers(
            pa.float32(), numeric["length"], decode_buffers(numeric),
            null_count=numeric["nullCount"], offset=numeric.get("offset", 0),
        )
        assert array[0].as_py() == 1.0
        assert not array[1].is_valid
        assert array[2].is_valid and math.isnan(array[2].as_py())
        assert array[3].as_py() == 4.0

        text = columns["label"]
        assert fields["label"]["type"] == {"name": "utf8"}
        labels = pa.Array.from_buffers(
            pa.string(), text["length"], decode_buffers(text),
            null_count=text["nullCount"], offset=text.get("offset", 0),
        )
        assert labels.to_pylist() == ["alpha", None, "λ/geo", "omega"]


def check_pyarrow_imports(pa) -> None:
    numeric = pa.array(
        [99.0, 1.0, None, float("nan"), 4.0, 99.0], type=pa.float32()
    ).slice(1, 4)
    strings = pa.array(
        ["skip", "alpha", None, "λ/geo", "omega", "skip"], type=pa.string()
    ).slice(1, 4)
    assert numeric.offset == strings.offset == 1

    fields = [
        {"name": "value", "nullable": True,
         "type": {"name": "floatingpoint", "precision": "SINGLE"}},
        {"name": "label", "nullable": True, "type": {"name": "utf8"}},
    ]
    columns = []
    for name, array in (("value", numeric), ("label", strings)):
        columns.append({
            "name": name, "length": len(array), "offset": array.offset,
            "nullCount": array.null_count,
            "buffers": [encode_buffer(buffer) for buffer in array.buffers()],
        })

    imported = node({
        "mode": "import", "rowCount": 4, "fields": fields, "columns": columns
    })
    expected = {"value": [1.0, None, "NaN", 4.0],
                "label": ["alpha", None, "λ/geo", "omega"]}
    assert imported["esm"] == expected, imported["esm"]
    assert imported["cjs"] == expected, imported["cjs"]


def main() -> None:
    import pyarrow as pa

    print(f"PyArrow {pa.__version__}: validating CrossJS ESM/CommonJS exports")
    check_crossjs_exports(pa)
    print("PyArrow: validating sliced numeric and UTF-8 imports")
    check_pyarrow_imports(pa)
    print("PyArrow runtime conformance: PASS")


if __name__ == "__main__":
    main()
