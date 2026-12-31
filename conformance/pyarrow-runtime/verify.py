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
  buffers: value.buffers.map(buffer => buffer ? Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength).toString('base64') : null)
});
const decode = entry => ({
  ...entry,
  buffers: entry.buffers.map(value => value === null ? null : Uint8Array.from(Buffer.from(value, 'base64')))
});
if (input.mode === 'export') {
  const output = {};
  for (const [name, T] of [['esm', Table], ['cjs', CjsTable]]) {
    const table = T.fromRows([{ value: 1 }, { value: null }, { value: NaN }, { value: 4 }], { dtypes: { value: 'float32' } });
    const descriptor = table.toArrowBuffers();
    output[name] = { field: descriptor.schema.fields[0], entry: encode(descriptor.columns[0]) };
  }
  process.stdout.write(JSON.stringify(output));
} else if (input.mode === 'import') {
  const descriptor = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: input.entry.length,
    schema: { fields: [input.field] }, columns: [decode(input.entry)]
  };
  const output = {};
  for (const [name, T] of [['esm', Table], ['cjs', CjsTable]]) {
    const values = T.fromArrowBuffers(descriptor).column('value').toArray();
    output[name] = values.map(value => Number.isNaN(value) ? 'NaN' : value);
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

def b64(buffer) -> str | None:
    return None if buffer is None else base64.b64encode(buffer).decode("ascii")

def main() -> None:
    import pyarrow as pa

    # CrossJS -> PyArrow: validity and valid NaN must remain distinct.
    exported = node({"mode": "export"})
    for runtime in ("esm", "cjs"):
        field = exported[runtime]["field"]
        entry = exported[runtime]["entry"]
        assert field["type"] == {"name": "floatingpoint", "precision": "SINGLE"}
        validity, values = [None if item is None else base64.b64decode(item) for item in entry["buffers"]]
        array = pa.Array.from_buffers(
            pa.float32(), entry["length"],
            [pa.py_buffer(validity) if validity is not None else None, pa.py_buffer(values)],
            null_count=entry["nullCount"], offset=entry.get("offset", 0),
        )
        assert array[0].as_py() == 1.0
        assert not array[1].is_valid
        assert array[2].is_valid and math.isnan(array[2].as_py())
        assert array[3].as_py() == 4.0

    # PyArrow -> CrossJS: use a sliced vector with a non-zero logical offset.
    source = pa.array([99.0, 1.0, None, float("nan"), 99.0], type=pa.float32()).slice(1, 3)
    buffers = source.buffers()
    payload = {
        "mode": "import",
        "field": {
            "name": "value", "nullable": True,
            "type": {"name": "floatingpoint", "precision": "SINGLE"},
        },
        "entry": {
            "name": "value", "length": len(source), "offset": source.offset,
            "nullCount": source.null_count,
            "buffers": [b64(buffers[0]), b64(buffers[1])],
        },
    }
    imported = node(payload)
    expected = [1.0, None, "NaN"]
    assert imported["esm"] == expected, imported["esm"]
    assert imported["cjs"] == expected, imported["cjs"]
    print("PyArrow runtime conformance: PASS (ESM/CJS, null vs NaN, sliced offset)")

if __name__ == "__main__":
    main()
