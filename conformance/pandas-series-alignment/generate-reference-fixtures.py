#!/usr/bin/env python3
"""Regenerate independent pandas Series alignment fixtures.

Requires pandas. The CrossJS test suite consumes the committed JSON and does
not require Python or pandas at runtime.
"""
import argparse
import json
from pathlib import Path

import pandas as pd

CASES = [["identical-duplicate-index",[1,2],["a","a"],[10,20],["a","a"]],["duplicate-left-unique-right",[1,2],["a","a"],[10],["a"]],["unique-left-duplicate-right",[1],["a"],[10,20],["a","a"]],["unequal-duplicate-counts",[1,2],["a","a"],[10,20,30],["a","a","a"]],["mixed-duplicate-cartesian",[1,2,3],["a","a","b"],[10,20,30],["a","b","b"]],["reordered-duplicate-index",[1,2,3],["a","b","a"],[10,20,30],["a","a","b"]],["outer-unmatched-labels",[1,2,3],["a","a","b"],[10,20],["a","c"]],["duplicate-plus-right-only",[1,2],["a","a"],[10,20],["a","b"]]]

def normalize(value):
    if pd.isna(value):
        return {"missing": True}
    return value.item() if hasattr(value, "item") else value

def build_fixture():
    results = []
    for name, left_values, left_index, right_values, right_index in CASES:
        left = pd.Series(left_values, index=left_index, dtype="int64")
        right = pd.Series(right_values, index=right_index, dtype="int64")
        result = left + right
        results.append({
            "name": name,
            "left": {"values": left_values, "index": left_index},
            "right": {"values": right_values, "index": right_index},
            "expected": {
                "index": result.index.tolist(),
                "values": [normalize(value) for value in result.tolist()],
            },
        })
    return {
        "schemaVersion": 1,
        "reference": {
            "ecosystem": "pandas",
            "version": pd.__version__,
            "api": "Series.__add__ / Series.align",
            "note": (
                "Results are captured from actual pandas Series arithmetic. "
                "NaN produced for unmatched labels is normalized to {missing:true}; "
                "CrossJS represents unmatched labels as undefined."
            ),
        },
        "cases": results,
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    target = Path(__file__).with_name("reference-fixtures.json")
    rendered = json.dumps(build_fixture(), indent=2, ensure_ascii=False) + "\\n"
    if args.check:
        if not target.exists() or target.read_text(encoding="utf-8") != rendered:
            raise SystemExit("pandas Series alignment fixtures are stale; regenerate them")
        print("pandas Series alignment fixtures are current")
    else:
        target.write_text(rendered, encoding="utf-8")
        print(f"wrote {target}")

if __name__ == "__main__":
    main()
