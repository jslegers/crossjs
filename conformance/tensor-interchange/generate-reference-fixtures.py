#!/usr/bin/env python3
"""Regenerate NumPy/PyTorch CPU tensor reference fixtures.

Requires NumPy and PyTorch. The generated JSON is consumed by the dependency-free
CrossJS conformance tests; neither framework is a CrossJS runtime dependency.
"""
import argparse
import json
from pathlib import Path

import numpy as np
import torch


def json_number(value):
    value = float(value)
    return int(value) if value.is_integer() else value


def numpy_case(name, array, storage, supported=True, reason=None):
    base_pointer = storage.__array_interface__["data"][0]
    offset = ((array.__array_interface__["data"][0] - base_pointer) // array.dtype.itemsize
              if array.size else 0)
    result = {
        "name": name,
        "shape": list(array.shape),
        "strides": [int(value // array.dtype.itemsize) for value in array.strides],
        "offset": int(offset),
        "storage": [json_number(value) for value in storage.reshape(-1)],
        "values": [json_number(value) for value in array.reshape(-1)],
        "contiguous": bool(array.flags.c_contiguous),
        "readonly": not bool(array.flags.writeable),
        "overlapping": bool(array.size) and any(dimension > 1 and stride == 0 for dimension, stride in zip(array.shape, [value // array.dtype.itemsize for value in array.strides])),
        "dtype": str(array.dtype),
        "crossjsSupported": supported,
    }
    if reason:
        result["reason"] = reason
    return result


def torch_case(name, tensor, storage):
    return {
        "name": name,
        "shape": list(tensor.shape),
        "strides": list(tensor.stride()),
        "offset": int(tensor.storage_offset()),
        "storage": [json_number(value) for value in storage.reshape(-1).tolist()],
        "values": [json_number(value) for value in tensor.reshape(-1).tolist()],
        "contiguous": bool(tensor.is_contiguous()),
        "readonly": False,
        "overlapping": any(dimension > 1 and stride == 0 for dimension, stride in zip(tensor.shape, tensor.stride())),
        "dtype": str(tensor.dtype).replace("torch.", ""),
        "crossjsSupported": True,
    }


def build_fixture():
    np_base = np.arange(6, dtype=np.float32).reshape(2, 3)
    torch_base = torch.arange(6, dtype=torch.float32).reshape(2, 3)
    np_vector = np.array([1, 2, 3], dtype=np.float32)
    torch_vector = torch.tensor([1, 2, 3], dtype=torch.float32)
    np_scalar = np.array(7, dtype=np.float32)
    torch_scalar = torch.tensor(7, dtype=torch.float32)
    np_empty = np.empty((0, 3), dtype=np.float32)
    torch_empty = torch.empty((0, 3), dtype=torch.float32)

    numpy_cases = [
        numpy_case("contiguous", np_base, np_base),
        numpy_case("transpose", np_base.T, np_base),
        numpy_case("strided-slice", np_base[:, ::2], np_base),
        numpy_case("offset-slice", np_base[1:, 1:], np_base),
        numpy_case("broadcast", np.broadcast_to(np_vector, (2, 3)), np_vector),
        numpy_case("scalar", np_scalar, np_scalar),
        numpy_case("empty", np_empty, np_empty),
        numpy_case("negative-stride", np_base[:, ::-1], np_base, supported=False,
                   reason="CrossJS NDArray does not support negative strides"),
    ]
    torch_cases = [
        torch_case("contiguous", torch_base, torch_base),
        torch_case("transpose", torch_base.T, torch_base),
        torch_case("strided-slice", torch_base[:, ::2], torch_base),
        torch_case("offset-slice", torch_base[1:, 1:], torch_base),
        torch_case("broadcast", torch_vector.expand(2, 3), torch_vector),
        torch_case("scalar", torch_scalar, torch_scalar),
        torch_case("empty", torch_empty, torch_empty),
    ]
    return {
        "schemaVersion": 1,
        "description": (
            "CPU tensor metadata and logical values captured from NumPy and PyTorch. "
            "Strides and offsets are in elements. crossjsSupported records whether "
            "the current CrossJS NDArray view contract can represent the case."
        ),
        "references": {"numpy": np.__version__, "pytorch": torch.__version__},
        "cases": {"numpy": numpy_cases, "pytorch": torch_cases},
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=Path(__file__).with_name("reference-fixtures.json"))
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    fixture = build_fixture()
    rendered = json.dumps(fixture, indent=2) + "\n"
    if args.check:
        if not args.output.exists() or json.loads(args.output.read_text(encoding="utf-8")) != fixture:
            raise SystemExit("Tensor reference fixtures are stale; regenerate them.")
        return
    args.output.write_text(rendered, encoding="utf-8")


if __name__ == "__main__":
    main()
