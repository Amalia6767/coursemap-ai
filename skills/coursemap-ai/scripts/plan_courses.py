#!/usr/bin/env python3
"""Generate deterministic, explainable course portfolios."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

from coursemap_core import CourseMapError, dump_json, load_json, plan, render_markdown


SKILL_DIR = Path(__file__).resolve().parent.parent


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--courses", help="Canonical course catalog JSON")
    parser.add_argument("--profile", help="Local learner profile JSON")
    parser.add_argument("--demo", action="store_true", help="Use the bundled synthetic demo")
    parser.add_argument("--format", choices=("json", "markdown"), default="json")
    parser.add_argument("--output", help="Write output to this path instead of stdout")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.demo:
        courses_path = SKILL_DIR / "assets" / "demo-courses.json"
        profile_path = SKILL_DIR / "assets" / "demo-profile.json"
    elif args.courses and args.profile:
        courses_path = Path(args.courses)
        profile_path = Path(args.profile)
    else:
        print("Provide --courses and --profile, or use --demo.", file=sys.stderr)
        return 2

    try:
        result = plan(load_json(courses_path), load_json(profile_path))
        rendered = dump_json(result) if args.format == "json" else render_markdown(result)
    except (OSError, ValueError, CourseMapError) as exc:
        print(f"CourseMap AI error: {exc}", file=sys.stderr)
        return 1

    if args.output:
        Path(args.output).write_text(rendered, encoding="utf-8")
    else:
        print(rendered, end="" if rendered.endswith("\n") else "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

