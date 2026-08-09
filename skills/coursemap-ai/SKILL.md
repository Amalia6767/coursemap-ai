---
name: coursemap-ai
description: Explore university course catalogs, learn preferences through representative comparisons, evaluate each course's marginal capability value against required and selected courses, detect timetable and workload constraints, and compare Pareto-efficient course portfolios. Use when a user provides course catalogs, syllabi, timetables, program requirements, CSV/JSON course data, or asks for elective discovery, course comparison, curriculum planning, or schedule-aware course selection.
---

# CourseMap AI

Help a learner discover courses before ranking them, then build explainable course portfolios. Keep official facts, semantic interpretation, and personal preference separate.

## Protect private data first

- Never request or retain passwords, cookies, authentication tokens, browser profiles, student IDs, or authenticated registration pages.
- Prefer public catalogs, synthetic data, and user-created local files.
- Treat the user's required courses, selected courses, preferences, and timetable as local session data. Do not add them to a repository unless the user explicitly asks and confirms the data is safe to publish.
- Redact names, IDs, email addresses, and enrollment details from screenshots or exports before processing.
- Never claim that a plan is enrolled, approved, or officially eligible. End with an official-system verification checklist.

## Run the workflow

### 1. Inspect and normalize

Identify which input facts are authoritative and record their provenance. Read `references/data-schema.md` before creating or repairing course data.

Normalize a CSV or JSON catalog:

```bash
python3 <skill-dir>/scripts/normalize_courses.py INPUT --output courses.json
```

If the input lacks fields, preserve uncertainty instead of inventing facts. Use `eligibility.status: unknown` when eligibility is not documented.

### 2. Discover

Summarize the course space by topic, capability, department, level, and workload. Apply only evidenced hard exclusions. Do not collapse discovery into a Top 10 list.

### 3. Explore

Show a small, diverse set of representative courses. Ask for reactions such as `love`, `like`, `neutral`, or `dislike`, plus a short reason. Record those reactions as `preference_events`; do not overwrite the history with an unexplained profile update.

Append a reaction to a local profile:

```bash
python3 <skill-dir>/scripts/record_preference.py profile.json \
  --course-id "COURSE 101" \
  --reaction like \
  --reason "I prefer hands-on projects"
```

Read `references/workflow.md` for the exploration policy and response contract.

### 4. Compose

Map required and already selected courses to the learner's current capability coverage. Explain likely gaps and overlaps before evaluating new electives.

### 5. Optimize

Run the deterministic planner on canonical course and profile JSON:

```bash
python3 <skill-dir>/scripts/plan_courses.py \
  --courses courses.json \
  --profile profile.json \
  --format markdown \
  --output plan.md
```

Use `--format json` when another tool will consume the result. To verify the installation without personal data, run:

```bash
python3 <skill-dir>/scripts/plan_courses.py --demo --format markdown
```

The planner handles time conflicts, credit and course-count limits, workload budgets, eligibility signals, marginal capability gain, novelty, redundancy, and Pareto filtering. Treat its semantic labels as user-editable interpretations, not official facts.

### 6. Decide

Present multiple non-dominated portfolios whenever they exist. For each plan, state:

- what capabilities and interests it advances;
- what it repeats or sacrifices;
- workload, credits, timetable, and eligibility risks;
- which source facts remain unknown;
- what the learner must verify in the official registration system.

Do not silently choose a single winner or hide trade-offs inside one total score.

## Keep the boundary clear

Use deterministic code for dates, times, credits, limits, and explicit eligibility states. Use language reasoning for interpreting descriptions, suggesting tags or capabilities, eliciting preferences, and explaining structured results. Mark inferred labels as inferred and preserve the source text that supports them.
