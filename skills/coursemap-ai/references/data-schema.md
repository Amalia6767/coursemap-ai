# CourseMap AI data schema

Use UTF-8 JSON. The scripts use only the Python standard library.

## Catalog

```json
{
  "schema_version": "1.0",
  "institution": "demo",
  "term": "2026-fall",
  "courses": []
}
```

Each course supports these fields:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable course or section identifier; required |
| `title` | string | Display title; required |
| `description` | string | Source description |
| `credits` | number | Official credit value when known |
| `department` | string | Department or subject |
| `level` | string | Undergraduate, postgraduate, or local equivalent |
| `tags` | string[] | Interpreted topics; user-editable |
| `capabilities` | object | Capability name to level from 0–3 |
| `workload.weekly_hours` | number | Estimated weekly total |
| `workload.reading/coding/team_project/presentation/exam` | number | Relative intensity from 0–3 |
| `eligibility.status` | string | `eligible`, `approval-required`, `ineligible`, or `unknown` |
| `eligibility.notes` | string | Source-backed restriction or uncertainty |
| `meetings` | array | Objects with `day`, `start`, `end`; optional `weeks` |
| `source` | object | `type`, `reference`, and optional `retrieved_at` |

Times use 24-hour `HH:MM`. Days may use `Mon` through `Sun` or full English names. If `weeks` is omitted, the meeting is assumed to recur throughout the term. Two intervals that only touch at an endpoint do not conflict.

Capability levels mean: 0 absent, 1 exposure, 2 applied practice, 3 substantial practice. These values are interpretations unless a source explicitly defines them.

## Profile

```json
{
  "required_courses": ["CORE 100"],
  "selected_courses": [],
  "interest_weights": {"ai": 3, "design": 2},
  "capability_goals": {"prototyping": 3, "research": 2},
  "constraints": {
    "max_credits": 6,
    "max_courses": 2,
    "max_weekly_hours": 18,
    "blocked_times": [
      {"day": "Fri", "start": "18:00", "end": "21:00", "label": "personal commitment"}
    ]
  },
  "preference_events": [
    {"course_id": "DES 220", "reaction": "like", "reason": "hands-on prototyping"}
  ]
}
```

All fields except `constraints` are optional. `required_courses` and `selected_courses` must reference course IDs in the catalog if their capability coverage should be counted. `blocked_times` stay in the user's local profile and should not be committed to a public repository.

## Normalizer CSV columns

Required: `id`, `title`.

Supported optional columns:

```text
description,credits,department,level,tags,capabilities,weekly_hours,
meeting_day,meeting_start,meeting_end,weeks,
eligibility_status,eligibility_notes,source_reference
```

Separate tags with semicolons. Write capabilities as `name:level;name:level` and weeks as `1;2;3`. Repeated rows with the same course ID are combined as additional meetings.

## Planner output

JSON output contains `course_map`, `current_capabilities`, `candidate_evaluations`, `rejected_courses`, `pareto_portfolios`, and `verification_checklist`. Scores remain separate; there is intentionally no universal total score.

