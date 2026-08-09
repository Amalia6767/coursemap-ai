#!/usr/bin/env python3
"""Normalize CSV or JSON course data into the CourseMap AI schema."""

from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path
import sys
from typing import Any

from coursemap_core import CourseMapError, dump_json, normalize_catalog


def _split(value: str) -> list[str]:
    return [part.strip() for part in (value or "").split(";") if part.strip()]


def _capabilities(value: str) -> dict[str, float]:
    result = {}
    for item in _split(value):
        if ":" not in item:
            raise CourseMapError(f"Capability must use name:level syntax: {item!r}")
        name, level = item.rsplit(":", 1)
        result[name.strip().lower()] = float(level)
    return result


def load_csv(path: Path, institution: str, term: str) -> dict[str, Any]:
    combined: dict[str, dict[str, Any]] = {}
    with path.open(encoding="utf-8-sig", newline="") as handle:
        for row_number, row in enumerate(csv.DictReader(handle), 2):
            course_id = (row.get("id") or "").strip()
            title = (row.get("title") or "").strip()
            if not course_id or not title:
                raise CourseMapError(f"CSV row {row_number} needs id and title")
            course = combined.setdefault(course_id, {
                "id": course_id,
                "title": title,
                "description": (row.get("description") or "").strip(),
                "credits": row.get("credits") or 0,
                "department": (row.get("department") or "").strip(),
                "level": (row.get("level") or "").strip(),
                "tags": _split(row.get("tags", "")),
                "capabilities": _capabilities(row.get("capabilities", "")),
                "workload": {"weekly_hours": row.get("weekly_hours") or 0},
                "eligibility": {
                    "status": (row.get("eligibility_status") or "unknown").strip(),
                    "notes": (row.get("eligibility_notes") or "").strip(),
                },
                "meetings": [],
                "source": {
                    "type": "user-import",
                    "reference": (row.get("source_reference") or "").strip(),
                },
            })
            if row.get("meeting_day"):
                meeting: dict[str, Any] = {
                    "day": row["meeting_day"],
                    "start": row.get("meeting_start", ""),
                    "end": row.get("meeting_end", ""),
                }
                weeks = _split(row.get("weeks", ""))
                if weeks:
                    meeting["weeks"] = [int(week) for week in weeks]
                course["meetings"].append(meeting)
    return normalize_catalog({
        "schema_version": "1.0",
        "institution": institution,
        "term": term,
        "courses": list(combined.values()),
    })


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", help="Input .csv or .json file")
    parser.add_argument("--output", required=True, help="Output canonical JSON path")
    parser.add_argument("--institution", default="unknown", help="Catalog institution label")
    parser.add_argument("--term", default="unknown", help="Catalog term label")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    path = Path(args.input)
    try:
        if path.suffix.lower() == ".csv":
            catalog = load_csv(path, args.institution, args.term)
        elif path.suffix.lower() == ".json":
            with path.open(encoding="utf-8") as handle:
                catalog = normalize_catalog(json.load(handle))
            if catalog["institution"] == "unknown":
                catalog["institution"] = args.institution
            if catalog["term"] == "unknown":
                catalog["term"] = args.term
        else:
            raise CourseMapError("Input must end in .csv or .json")
        dump_json(catalog, args.output)
    except (OSError, ValueError, CourseMapError) as exc:
        print(f"CourseMap AI error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

