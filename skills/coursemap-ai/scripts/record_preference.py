#!/usr/bin/env python3
"""Append a preference event to a local CourseMap AI profile."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sys


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("profile", help="Local profile JSON to read")
    parser.add_argument("--course-id", required=True, help="Course identifier shown to the learner")
    parser.add_argument("--reaction", required=True, choices=("love", "like", "neutral", "dislike"))
    parser.add_argument("--reason", default="", help="Short learner-provided reason")
    parser.add_argument("--output", help="Output path; defaults to updating the input profile")
    parser.add_argument("--recorded-at", help="ISO 8601 timestamp; defaults to current UTC time")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    source = Path(args.profile)
    destination = Path(args.output) if args.output else source
    try:
        with source.open(encoding="utf-8") as handle:
            profile = json.load(handle)
        if not isinstance(profile, dict):
            raise ValueError("Profile must be a JSON object")
        events = profile.setdefault("preference_events", [])
        if not isinstance(events, list):
            raise ValueError("preference_events must be a list")
        events.append({
            "course_id": args.course_id.strip(),
            "reaction": args.reaction,
            "reason": args.reason.strip(),
            "recorded_at": args.recorded_at or datetime.now(timezone.utc).isoformat(),
        })
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(
            json.dumps(profile, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"CourseMap AI error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

