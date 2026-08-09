#!/usr/bin/env python3
"""Deterministic planning primitives for CourseMap AI."""

from __future__ import annotations

import itertools
import json
from pathlib import Path
from typing import Any, Iterable


ELIGIBILITY_CONFIDENCE = {
    "eligible": 1.0,
    "approval-required": 0.6,
    "unknown": 0.4,
    "ineligible": 0.0,
}
REACTION_ADJUSTMENT = {
    "love": 0.15,
    "like": 0.08,
    "neutral": 0.0,
    "dislike": -0.15,
}
DAY_ALIASES = {
    "monday": "Mon", "mon": "Mon",
    "tuesday": "Tue", "tue": "Tue", "tues": "Tue",
    "wednesday": "Wed", "wed": "Wed",
    "thursday": "Thu", "thu": "Thu", "thur": "Thu", "thurs": "Thu",
    "friday": "Fri", "fri": "Fri",
    "saturday": "Sat", "sat": "Sat",
    "sunday": "Sun", "sun": "Sun",
}


class CourseMapError(ValueError):
    """Raised for invalid CourseMap input."""


def load_json(path: str | Path) -> Any:
    with Path(path).open(encoding="utf-8") as handle:
        return json.load(handle)


def dump_json(data: Any, path: str | Path | None = None) -> str:
    rendered = json.dumps(data, ensure_ascii=False, indent=2, sort_keys=False) + "\n"
    if path:
        Path(path).write_text(rendered, encoding="utf-8")
    return rendered


def _number(value: Any, default: float = 0.0) -> float:
    if value in (None, ""):
        return default
    try:
        return float(value)
    except (TypeError, ValueError) as exc:
        raise CourseMapError(f"Expected a number, got {value!r}") from exc


def normalize_day(value: str) -> str:
    day = DAY_ALIASES.get(str(value).strip().lower())
    if not day:
        raise CourseMapError(f"Unsupported meeting day: {value!r}")
    return day


def minutes(value: str) -> int:
    try:
        hour, minute = (int(part) for part in str(value).split(":"))
    except (ValueError, TypeError) as exc:
        raise CourseMapError(f"Time must use HH:MM, got {value!r}") from exc
    if not 0 <= hour <= 23 or not 0 <= minute <= 59:
        raise CourseMapError(f"Invalid time: {value!r}")
    return hour * 60 + minute


def normalize_meeting(raw: dict[str, Any]) -> dict[str, Any]:
    meeting = {
        "day": normalize_day(raw.get("day", "")),
        "start": str(raw.get("start", "")).strip(),
        "end": str(raw.get("end", "")).strip(),
    }
    if minutes(meeting["start"]) >= minutes(meeting["end"]):
        raise CourseMapError(f"Meeting must end after it starts: {raw!r}")
    weeks = raw.get("weeks")
    if weeks:
        meeting["weeks"] = sorted({int(week) for week in weeks})
    if raw.get("label"):
        meeting["label"] = str(raw["label"])
    return meeting


def normalize_course(raw: dict[str, Any]) -> dict[str, Any]:
    course_id = str(raw.get("id", "")).strip()
    title = str(raw.get("title", "")).strip()
    if not course_id or not title:
        raise CourseMapError("Every course needs non-empty id and title fields")

    workload = raw.get("workload") or {}
    eligibility = raw.get("eligibility") or {}
    status = str(eligibility.get("status", "unknown")).strip().lower()
    if status not in ELIGIBILITY_CONFIDENCE:
        raise CourseMapError(f"Unsupported eligibility status for {course_id}: {status}")

    capabilities = {}
    for name, level in (raw.get("capabilities") or {}).items():
        numeric = _number(level)
        if not 0 <= numeric <= 3:
            raise CourseMapError(f"Capability levels must be 0-3: {course_id}/{name}")
        capabilities[str(name).strip().lower()] = numeric

    return {
        "id": course_id,
        "title": title,
        "description": str(raw.get("description", "")).strip(),
        "credits": _number(raw.get("credits")),
        "department": str(raw.get("department", "")).strip(),
        "level": str(raw.get("level", "")).strip(),
        "tags": sorted({str(tag).strip().lower() for tag in raw.get("tags", []) if str(tag).strip()}),
        "capabilities": capabilities,
        "workload": {
            "weekly_hours": _number(workload.get("weekly_hours")),
            "reading": _number(workload.get("reading")),
            "coding": _number(workload.get("coding")),
            "team_project": _number(workload.get("team_project")),
            "presentation": _number(workload.get("presentation")),
            "exam": _number(workload.get("exam")),
        },
        "eligibility": {
            "status": status,
            "notes": str(eligibility.get("notes", "")).strip(),
        },
        "meetings": [normalize_meeting(item) for item in raw.get("meetings", [])],
        "source": raw.get("source") or {"type": "unknown", "reference": ""},
    }


def normalize_catalog(raw: Any) -> dict[str, Any]:
    if isinstance(raw, list):
        raw = {"courses": raw}
    if not isinstance(raw, dict) or not isinstance(raw.get("courses"), list):
        raise CourseMapError("Catalog JSON must be a course list or an object with a courses list")
    courses = [normalize_course(course) for course in raw["courses"]]
    ids = [course["id"] for course in courses]
    if len(ids) != len(set(ids)):
        raise CourseMapError("Catalog contains duplicate course IDs; normalize repeated sections first")
    return {
        "schema_version": str(raw.get("schema_version", "1.0")),
        "institution": str(raw.get("institution", "unknown")),
        "term": str(raw.get("term", "unknown")),
        "courses": courses,
    }


def _week_overlap(left: dict[str, Any], right: dict[str, Any]) -> bool:
    left_weeks = set(left.get("weeks", []))
    right_weeks = set(right.get("weeks", []))
    return not left_weeks or not right_weeks or bool(left_weeks & right_weeks)


def meetings_conflict(left: dict[str, Any], right: dict[str, Any]) -> bool:
    return (
        normalize_day(left["day"]) == normalize_day(right["day"])
        and _week_overlap(left, right)
        and minutes(left["start"]) < minutes(right["end"])
        and minutes(right["start"]) < minutes(left["end"])
    )


def conflict_labels(
    meetings: Iterable[dict[str, Any]],
    occupied: Iterable[tuple[str, dict[str, Any]]],
) -> list[str]:
    labels = []
    for meeting in meetings:
        for label, other in occupied:
            if meetings_conflict(meeting, other):
                labels.append(
                    f"{meeting['day']} {meeting['start']}-{meeting['end']} conflicts with {label}"
                )
    return sorted(set(labels))


def capability_coverage(courses: Iterable[dict[str, Any]]) -> dict[str, float]:
    coverage: dict[str, float] = {}
    for course in courses:
        for name, level in course["capabilities"].items():
            coverage[name] = max(coverage.get(name, 0.0), float(level))
    return dict(sorted(coverage.items()))


def _combined_capabilities(courses: Iterable[dict[str, Any]]) -> dict[str, float]:
    return capability_coverage(courses)


def _interest_fit(courses: list[dict[str, Any]], profile: dict[str, Any]) -> float:
    weights = {str(k).lower(): max(0.0, _number(v)) for k, v in (profile.get("interest_weights") or {}).items()}
    denominator = sum(weights.values())
    tag_union = {tag for course in courses for tag in course["tags"]}
    base = sum(weights.get(tag, 0.0) for tag in tag_union) / denominator if denominator else 0.0
    course_ids = {course["id"] for course in courses}
    adjustments = [
        REACTION_ADJUSTMENT.get(str(event.get("reaction", "")).lower(), 0.0)
        for event in profile.get("preference_events", [])
        if event.get("course_id") in course_ids
    ]
    return round(max(0.0, min(1.0, base + (sum(adjustments) / max(1, len(courses))))), 4)


def _portfolio_metrics(
    courses: list[dict[str, Any]],
    current: dict[str, float],
    profile: dict[str, Any],
) -> dict[str, Any]:
    candidate = _combined_capabilities(courses)
    goals = {str(k).lower(): max(0.0, _number(v)) for k, v in (profile.get("capability_goals") or {}).items()}
    goal_denominator = sum(goal * max(goal, 1.0) for goal in goals.values())
    gain_units = 0.0
    for name, goal in goals.items():
        before = min(goal, current.get(name, 0.0))
        after = min(goal, max(current.get(name, 0.0), candidate.get(name, 0.0)))
        gain_units += goal * max(0.0, after - before)

    positive = {name: level for name, level in candidate.items() if level > 0}
    novelty = (
        sum(1 for name in positive if current.get(name, 0.0) == 0) / len(positive)
        if positive else 0.0
    )
    capability_units = sum(positive.values())
    overlap = sum(min(level, current.get(name, 0.0)) for name, level in positive.items())
    redundancy = overlap / capability_units if capability_units else 0.0
    weekly_hours = sum(course["workload"]["weekly_hours"] for course in courses)
    max_hours = _number((profile.get("constraints") or {}).get("max_weekly_hours"))
    workload_fit = max(0.0, 1.0 - weekly_hours / max_hours) if max_hours else 1.0

    return {
        "interest_fit": _interest_fit(courses, profile),
        "capability_gain": round(gain_units / goal_denominator, 4) if goal_denominator else 0.0,
        "novelty": round(novelty, 4),
        "redundancy_penalty": round(redundancy, 4),
        "workload_fit": round(workload_fit, 4),
        "eligibility_confidence": round(min(
            ELIGIBILITY_CONFIDENCE[course["eligibility"]["status"]] for course in courses
        ), 4),
        "credits": round(sum(course["credits"] for course in courses), 2),
        "weekly_hours": round(weekly_hours, 2),
    }


def _internal_conflicts(courses: list[dict[str, Any]]) -> list[str]:
    reasons = []
    for left, right in itertools.combinations(courses, 2):
        for first in left["meetings"]:
            for second in right["meetings"]:
                if meetings_conflict(first, second):
                    reasons.append(
                        f"{left['id']} conflicts with {right['id']} on {first['day']}"
                    )
    return sorted(set(reasons))


def _dominates(left: dict[str, Any], right: dict[str, Any]) -> bool:
    maximize = (
        "interest_fit",
        "capability_gain",
        "novelty",
        "workload_fit",
        "eligibility_confidence",
    )
    left_vector = [left["metrics"][key] for key in maximize] + [-left["metrics"]["redundancy_penalty"]]
    right_vector = [right["metrics"][key] for key in maximize] + [-right["metrics"]["redundancy_penalty"]]
    return all(a >= b for a, b in zip(left_vector, right_vector)) and any(
        a > b for a, b in zip(left_vector, right_vector)
    )


def _course_map(courses: list[dict[str, Any]]) -> dict[str, Any]:
    topics: dict[str, list[str]] = {}
    capabilities: dict[str, list[str]] = {}
    for course in courses:
        for tag in course["tags"]:
            topics.setdefault(tag, []).append(course["id"])
        for capability in course["capabilities"]:
            capabilities.setdefault(capability, []).append(course["id"])
    return {
        "topics": {key: sorted(value) for key, value in sorted(topics.items())},
        "capabilities": {key: sorted(value) for key, value in sorted(capabilities.items())},
    }


def plan(catalog: dict[str, Any], profile: dict[str, Any]) -> dict[str, Any]:
    catalog = normalize_catalog(catalog)
    profile = profile or {}
    constraints = profile.get("constraints") or {}
    by_id = {course["id"]: course for course in catalog["courses"]}
    baseline_ids = list(dict.fromkeys(
        list(profile.get("required_courses", [])) + list(profile.get("selected_courses", []))
    ))
    missing_baseline = [course_id for course_id in baseline_ids if course_id not in by_id]
    baseline = [by_id[course_id] for course_id in baseline_ids if course_id in by_id]
    current = capability_coverage(baseline)

    occupied: list[tuple[str, dict[str, Any]]] = []
    for course in baseline:
        occupied.extend((course["id"], meeting) for meeting in course["meetings"])
    for blocked in constraints.get("blocked_times", []):
        normalized = normalize_meeting(blocked)
        occupied.append((str(blocked.get("label", "blocked time")), normalized))

    rejected = []
    feasible = []
    candidate_evaluations = []
    max_credits = _number(constraints.get("max_credits"), float("inf"))
    max_hours = _number(constraints.get("max_weekly_hours"), float("inf"))
    for course in catalog["courses"]:
        if course["id"] in baseline_ids:
            continue
        reasons = []
        if course["eligibility"]["status"] == "ineligible":
            reasons.append("explicitly marked ineligible")
        if course["credits"] > max_credits:
            reasons.append(f"credits {course['credits']:g} exceed limit {max_credits:g}")
        if course["workload"]["weekly_hours"] > max_hours:
            reasons.append(f"weekly hours {course['workload']['weekly_hours']:g} exceed limit {max_hours:g}")
        reasons.extend(conflict_labels(course["meetings"], occupied))
        metrics = _portfolio_metrics([course], current, profile)
        evaluation = {
            "course_id": course["id"],
            "title": course["title"],
            "metrics": metrics,
            "eligibility": course["eligibility"],
        }
        candidate_evaluations.append(evaluation)
        if reasons:
            rejected.append({"course_id": course["id"], "reasons": reasons})
        else:
            feasible.append(course)

    max_courses = int(_number(constraints.get("max_courses"), 2))
    portfolios = []
    for size in range(1, min(max_courses, len(feasible)) + 1):
        for combination in itertools.combinations(feasible, size):
            courses = list(combination)
            conflicts = _internal_conflicts(courses)
            credits = sum(course["credits"] for course in courses)
            weekly_hours = sum(course["workload"]["weekly_hours"] for course in courses)
            if conflicts or credits > max_credits or weekly_hours > max_hours:
                continue
            portfolios.append({
                "course_ids": [course["id"] for course in courses],
                "titles": [course["title"] for course in courses],
                "metrics": _portfolio_metrics(courses, current, profile),
                "flags": [
                    f"{course['id']}: {course['eligibility']['status']}"
                    for course in courses
                    if course["eligibility"]["status"] != "eligible"
                ],
            })

    pareto = [
        portfolio for portfolio in portfolios
        if not any(_dominates(other, portfolio) for other in portfolios if other is not portfolio)
    ]
    pareto.sort(key=lambda item: (
        -item["metrics"]["capability_gain"],
        -item["metrics"]["interest_fit"],
        item["metrics"]["weekly_hours"],
        item["course_ids"],
    ))

    unknown_sources = [
        course["id"] for course in catalog["courses"]
        if not course.get("source", {}).get("reference")
    ]
    checklist = [
        "Verify current meeting times and section conflicts in the official system.",
        "Verify prerequisites, exclusions, program eligibility, and approval requirements.",
        "Verify credits, seat availability, deadlines, and final enrollment status.",
    ]
    if missing_baseline:
        checklist.append("Add missing baseline courses to the catalog: " + ", ".join(missing_baseline))
    if unknown_sources:
        checklist.append("Add or verify source references for: " + ", ".join(unknown_sources))

    return {
        "schema_version": "1.0",
        "institution": catalog["institution"],
        "term": catalog["term"],
        "course_map": _course_map(catalog["courses"]),
        "baseline_courses": baseline_ids,
        "current_capabilities": current,
        "candidate_evaluations": sorted(candidate_evaluations, key=lambda item: item["course_id"]),
        "rejected_courses": sorted(rejected, key=lambda item: item["course_id"]),
        "pareto_portfolios": pareto,
        "verification_checklist": checklist,
        "privacy_note": "Inputs are processed locally; do not commit personal profiles or authenticated data.",
    }


def render_markdown(result: dict[str, Any]) -> str:
    lines = [
        "# CourseMap AI plan",
        "",
        f"Catalog: **{result['institution']} / {result['term']}**",
        "",
        "## Current capability coverage",
        "",
    ]
    if result["current_capabilities"]:
        lines.extend(
            f"- `{name}`: {level:g}/3" for name, level in result["current_capabilities"].items()
        )
    else:
        lines.append("- No baseline capability data was supplied.")

    lines.extend(["", "## Pareto portfolios", ""])
    if not result["pareto_portfolios"]:
        lines.append("No feasible portfolio was found under the supplied constraints.")
    for index, portfolio in enumerate(result["pareto_portfolios"], 1):
        metrics = portfolio["metrics"]
        lines.extend([
            f"### Option {index}: {', '.join(portfolio['course_ids'])}",
            "",
            f"- Courses: {', '.join(portfolio['titles'])}",
            f"- Credits / weekly hours: {metrics['credits']:g} / {metrics['weekly_hours']:g}",
            f"- Interest fit: {metrics['interest_fit']:.2f}",
            f"- Capability gain: {metrics['capability_gain']:.2f}",
            f"- Novelty: {metrics['novelty']:.2f}",
            f"- Redundancy penalty: {metrics['redundancy_penalty']:.2f}",
            f"- Eligibility confidence: {metrics['eligibility_confidence']:.2f}",
        ])
        if portfolio["flags"]:
            lines.append(f"- Flags: {'; '.join(portfolio['flags'])}")
        lines.append("")

    lines.extend(["## Excluded candidates", ""])
    if result["rejected_courses"]:
        for item in result["rejected_courses"]:
            lines.append(f"- `{item['course_id']}`: {'; '.join(item['reasons'])}")
    else:
        lines.append("- None.")

    lines.extend(["", "## Official-system verification", ""])
    lines.extend(f"- [ ] {item}" for item in result["verification_checklist"])
    lines.extend(["", f"> Privacy: {result['privacy_note']}", ""])
    return "\n".join(lines)

