# CourseMap AI

[English](README.md) | [简体中文](README_zh-CN.md)

> Explore first. Decide later.

CourseMap AI is an open-source, AI-assisted curriculum discovery and portfolio planning project.

Most course tools begin after a student already knows what they want. CourseMap AI begins earlier: it helps students explore the full course space, learn what they care about through comparison, and build a set of courses whose combined value is greater than a list of individually relevant recommendations.

**Status:** pre-alpha product specification. The first executable prototype has not been released yet.

## The problem

Students rarely enter course selection with complete, stable preferences. Preferences emerge while they encounter unfamiliar subjects, compare trade-offs, and understand what their required courses already cover.

Existing tools are usually excellent at one of two tasks:

- finding courses similar to a stated interest;
- arranging already selected classes without time conflicts.

Those tasks leave two important questions unanswered:

1. How can a student discover interests they could not have stated before seeing the course space?
2. What does a course add to the curriculum the student is already taking?

CourseMap AI treats course selection as a human-in-the-loop discovery and portfolio optimization problem.

## Core idea

A conventional recommender estimates:

```text
Score(course | user_profile)
```

CourseMap AI evaluates:

```text
MarginalValue(
  course
  | required_courses,
    selected_electives,
    evolving_preferences,
    capability_goals,
    real_world_constraints
)
```

A good elective is not merely a course the student likes. It should add meaningful, explainable value to the curriculum they already have.

## Product flow

```text
Discover → Explore → Compose → Optimize → Decide
```

### 1. Discover

Build a browsable map of the course space. Apply only hard exclusions that are supported by evidence, such as an impossible timetable, incompatible course level, or an explicit eligibility restriction.

The objective is not to produce a Top 10 list. It is to help the learner see what exists.

### 2. Explore

Present representative courses and record reactions, pairwise comparisons, emerging interests, and rejections as events.

The preference model evolves over time. The exploration policy deliberately mixes:

- exploitation: courses aligned with current preferences;
- exploration: courses that may reveal a new direction.

### 3. Compose

Map required and already selected courses to capabilities, topics, and workload signals. Identify coverage, redundancy, and meaningful gaps before evaluating another elective.

### 4. Optimize

Combine academic value with deterministic constraints and real-life costs:

- timetable and section conflicts;
- credits and known eligibility rules;
- workload composition;
- campus changes and commute;
- approval requirements and uncertainty.

### 5. Decide

Return several non-dominated plans instead of one opaque winner, for example:

- maximum capability gain;
- strongest interest fit;
- lowest commute cost;
- most balanced workload;
- lowest eligibility and approval risk.

Every plan must explain what it gains, what it sacrifices, and what still needs to be verified.

## How it differs

| Tool category | What it usually solves | What CourseMap AI adds |
|---|---|---|
| Course catalog | What courses exist? | A navigable topic and capability map |
| Course recommender | What looks similar to my stated interests? | Preference formation through exploration |
| Degree planner | What satisfies program requirements? | Capability coverage and redundancy |
| Timetable builder | Which sections do not conflict? | Course choice and real-life trade-offs |
| CourseMap AI | What should this learner explore and combine next? | Marginal portfolio value and Pareto plans |

CourseMap AI is not intended to replace official registration systems. It prepares an evidence-backed plan and a verification checklist; enrollment remains in the institution's official system.

## v0.1 proof target

The first milestone will demonstrate one complete, testable loop:

```text
Load a normalized semester catalog
→ generate a course map
→ collect exploration feedback
→ update PreferenceState
→ add required and selected courses
→ evaluate marginal capability value and redundancy
→ return three explainable portfolio options
→ produce an official-system verification checklist
```

### In scope

- canonical course and section schema with provenance;
- synthetic demo dataset;
- one HKUST-oriented adapter interface;
- course topic/capability map;
- event-sourced `PreferenceState`;
- `CapabilityProfile` for the current portfolio;
- explainable marginal-value vector;
- deterministic time-conflict engine;
- Pareto candidate generation;
- uncertainty and verification checklist.

### Out of scope

- automatic enrollment;
- storing university credentials, cookies, or browser profiles;
- seat-sniping or bypassing approval requirements;
- claiming eligibility from an LLM response;
- broad multi-university coverage;
- tests that require a live model endpoint;
- a black-box universal course score.

## Planned architecture

```text
Institution adapters
        ↓
Canonical schema + provenance
        ↓
Deterministic constraints
        ↓
Semantic capability extraction
        ↓
Preference state
        ↓
Portfolio evaluator
        ↓
Pareto optimizer
        ↓
Explainable plans + verification checklist
```

The LLM is allowed to interpret language, propose semantic labels, and explain structured results. It is not the source of truth for credits, conflicts, prerequisites, eligibility, or enrollment status.

## Proposed repository layout

```text
coursemap-ai/
├─ README.md
├─ README_zh-CN.md
├─ LICENSE
├─ docs/
│  ├─ competitive-analysis.md
│  ├─ product-principles.md
│  └─ data-policy.md
├─ apps/
│  ├─ web/
│  └─ api/
├─ packages/
│  ├─ schema/
│  ├─ constraints/
│  ├─ preferences/
│  ├─ portfolio/
│  └─ optimizer/
├─ adapters/
│  ├─ demo/
│  └─ hkust/
├─ data/demo/
└─ tests/
```

## HKUST pilot

HKUST is the intended first validation environment, not an institutional endorsement.

The official SIS separates Search, Plan, Enroll, Enrollment Summary, and My Academics. That system is the transactional source of truth. CourseMap AI will focus on the work before those actions: exploration, comparison, portfolio construction, and preparation for validation.

Initial data work will use public catalog information, synthetic fixtures, or user-authorized imports. The project will not commit personal screenshots or authenticated SIS data.

Relevant official sources:

- [HKUST Postgraduate Program & Course Catalog](https://prog-crs.hkust.edu.hk/pgprog)
- [HKUST Academic Registry class enrollment information](https://registry.hkust.edu.hk/resource-library/class-enrollment-pg)

## Prior art

The initial design was informed by:

- [NUSMods](https://github.com/nusmodifications/nusmods) for sustainable course data and timetable infrastructure;
- [Prospectus](https://github.com/srivardhansajja/prospectus) for course exploration, prerequisite graphs, wishlist, and semester planning;
- [THU Course Pilot](https://github.com/brightcolin/thu-course-pilot) for natural-language constraints and tool-based scheduling;
- [class-arrange](https://github.com/RaymondzyLei/class-arrange) for deterministic schedule generation, semester snapshots, and update reconciliation.

Their licenses differ substantially. CourseMap AI will use clean-room implementations unless a dependency has an explicit compatible license and attribution is preserved. See [the full competitive analysis](docs/competitive-analysis.md).

## Design principles

1. **Explore before ranking.** Discovery is a product goal, not recommendation noise.
2. **Preferences are state, not profile fields.** Every update should be traceable to user feedback.
3. **Optimize portfolios, not isolated courses.** Redundancy and complementarity matter.
4. **Separate facts from interpretation.** Source evidence and uncertainty must remain visible.
5. **Keep hard rules deterministic.** LLM output cannot make a course officially eligible.
6. **Show trade-offs.** Do not hide value judgments inside one total score.
7. **Respect institutional boundaries.** Official systems remain the source of truth for enrollment.
8. **Protect student data by default.** Local-first state and synthetic demos are preferred.

## Roadmap

- [ ] Finalize the canonical course schema
- [ ] Add a synthetic demo catalog
- [ ] Implement the deterministic conflict engine
- [ ] Implement `PreferenceEvent` and `PreferenceState`
- [ ] Implement capability coverage and redundancy
- [ ] Implement marginal-value vectors
- [ ] Generate Pareto portfolio candidates
- [ ] Build the first Discover → Explore → Compose demo
- [ ] Define the HKUST adapter and data policy
- [ ] Publish a reproducible v0.1 walkthrough

## Research notes

The evidence, technical comparisons, maintenance signals, and license constraints behind this positioning are documented in [`docs/competitive-analysis.md`](docs/competitive-analysis.md). Data handling rules are documented in [`docs/data-policy.md`](docs/data-policy.md).

## Disclaimer

CourseMap AI is an independent planning project. It is not affiliated with, endorsed by, or connected to HKUST, NUS, Tsinghua University, USTC, or their registration systems. Always verify course information, eligibility, approvals, schedules, and enrollment status through official university channels.

## License

Project code and documentation are licensed under [Apache License 2.0](LICENSE), unless a file explicitly states otherwise. Course data, adapters, and third-party components may have separate terms and will be documented explicitly.
