# CourseMap AI

[English](README.md) | [简体中文](README_zh-CN.md)

> Explore first. Decide later.

CourseMap AI is an open-source, AI-assisted curriculum discovery and portfolio planning project.

Most course tools begin after a student already knows what they want. CourseMap AI begins earlier: it helps students explore the full course space, learn what they care about through comparison, and build a set of courses whose combined value is greater than a list of individually relevant recommendations.

**Status:** executable v0.1. Install it as a Codex Skill or run it as an offline Python tool. The bundled demo contains only fictional data.

## First, understand what this is

CourseMap AI is currently **not a website, mobile app, or official registration system**. It offers two ways to use the project:

| Your situation | Recommended path |
|---|---|
| You use Codex and want to explore courses in natural language | Option A: install the Codex Skill |
| You only want to see what it does | Run the bundled fictional demo after installation |
| You are comfortable with a terminal and want planning data to stay on your computer | Option B: run the offline Python tool |

Most people should start with Option A. You do not need to know Python or provide a university login.

## Option A: use it in Codex (recommended)

### Step 1: ask Codex to install the Skill

Open Codex, start a new task, and send this message:

```text
Install the CourseMap AI Skill from
https://github.com/Amalia6767/coursemap-ai/tree/main/skills/coursemap-ai
```

Codex will install it from the public GitHub repository. After installation succeeds, `$coursemap-ai` will be available in your next message.

### Step 2: run the fictional demo first

Send:

```text
Use $coursemap-ai. Run the complete bundled demo with the fictional catalog and profile.
Explain why courses are excluded and compare several portfolios with different trade-offs.
```

You should receive:

- the capabilities already covered by the baseline courses;
- courses excluded by timetable conflicts or explicit eligibility rules;
- several Pareto portfolios instead of one opaque ranking;
- interest fit, capability gain, redundancy, credits, and weekly workload for each portfolio;
- a checklist of facts that still require official verification.

### Step 3: analyze your own courses

Prepare a public course catalog or a redacted CSV/JSON file, attach it, and send:

```text
Use $coursemap-ai to analyze the attached course information.
Map the course space and ask about my preferences before ranking anything.
Compare portfolios using timetable, credits, workload, capability gain, and redundancy.
Mark uncertain prerequisites or eligibility as requiring official verification.
```

If you do not have CSV/JSON yet, provide a public catalog page or paste public course descriptions and ask Codex to structure them using the [data schema](skills/coursemap-ai/references/data-schema.md). The current version does not log in to or automatically read a university SIS.

## Option B: run it offline on your computer

This option is for terminal users who want course profiles and results to remain on their computer. It requires Git and Python 3.9 or later, but no API key.

### Step 1: download the project

```bash
git clone https://github.com/Amalia6767/coursemap-ai.git
cd coursemap-ai
```

Without Git, choose **Code → Download ZIP** on GitHub, extract the archive, and open that directory in a terminal.

### Step 2: run the fictional demo

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py --demo --format markdown
```

This command does not access a university account or personal course-selection data.

### Step 3: create local-only data copies

```bash
mkdir -p .coursemap
cp skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
cp skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
```

Edit the copies using the [data schema](skills/coursemap-ai/references/data-schema.md), then run:

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py \
  --courses .coursemap/courses.json \
  --profile .coursemap/profile.json \
  --format markdown \
  --output .coursemap/plan.md
```

The result is written to `.coursemap/plan.md`. `.coursemap/` and `*.local.json` are ignored by Git, so a normal commit will not publish the courses, timetable, or preferences stored there.

Append a new exploration reaction:

```bash
python3 skills/coursemap-ai/scripts/record_preference.py .coursemap/profile.json \
  --course-id "DES 220" --reaction like --reason "hands-on studio work"
```

The commands above target macOS and Linux. In Windows PowerShell, use `py` instead of `python3` and create the local copies with:

```powershell
New-Item -ItemType Directory -Force .coursemap
Copy-Item skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
Copy-Item skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
py skills/coursemap-ai/scripts/plan_courses.py --courses .coursemap/courses.json --profile .coursemap/profile.json --format markdown --output .coursemap/plan.md
```

## Privacy and product boundaries

- The repository contains only fictional demo data. It does not contain the maintainer's or any real student's course-selection information.
- Never commit or send names, student IDs, passwords, cookies, tokens, personal email addresses, or unredacted authenticated-system screenshots.
- The offline Python tool processes files on your computer. When using Codex, content you send is handled according to your Codex service and privacy settings, so redact it and provide only what the task requires.
- CourseMap AI supports exploration and planning only. It does not enroll in courses or replace official confirmation of schedules, credits, eligibility, approvals, or final enrollment status.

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

## v0.1 executable proof

The bundled skill now demonstrates one complete, testable loop:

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

### Implemented

- canonical course and section schema with provenance;
- synthetic demo dataset;
- course topic/capability map;
- append-only preference events and a reproducible preference state;
- `CapabilityProfile` for the current portfolio;
- explainable marginal-value vector;
- deterministic time-conflict engine;
- Pareto candidate generation;
- uncertainty and verification checklist.

Institution-specific adapters, including an HKUST-oriented public-data adapter, remain future work.

### Out of scope

- automatic enrollment;
- storing university credentials, cookies, or browser profiles;
- seat-sniping or bypassing approval requirements;
- claiming eligibility from an LLM response;
- broad multi-university coverage;
- tests that require a live model endpoint;
- a black-box universal course score.

## v0.1 architecture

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

## Repository layout

```text
coursemap-ai/
├─ README.md
├─ README_zh-CN.md
├─ LICENSE
├─ docs/
│  ├─ competitive-analysis.md
│  └─ data-policy.md
└─ skills/coursemap-ai/
   ├─ SKILL.md
   ├─ agents/openai.yaml
   ├─ assets/
   │  ├─ demo-courses.json
   │  └─ demo-profile.json
   ├─ references/
   ├─ scripts/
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

- [x] Finalize the canonical course schema
- [x] Add a synthetic demo catalog
- [x] Implement the deterministic conflict engine
- [x] Add append-only preference events and a local recording command
- [x] Implement capability coverage and redundancy
- [x] Implement marginal-value vectors
- [x] Generate Pareto portfolio candidates
- [x] Build the first Discover → Explore → Compose workflow
- [ ] Implement an HKUST public-data adapter
- [x] Publish a reproducible v0.1 command-line walkthrough

## Research notes

The evidence, technical comparisons, maintenance signals, and license constraints behind this positioning are documented in [`docs/competitive-analysis.md`](docs/competitive-analysis.md). Data handling rules are documented in [`docs/data-policy.md`](docs/data-policy.md).

## Disclaimer

CourseMap AI is an independent planning project. It is not affiliated with, endorsed by, or connected to HKUST, NUS, Tsinghua University, USTC, or their registration systems. Always verify course information, eligibility, approvals, schedules, and enrollment status through official university channels.

## License

Project code and documentation are licensed under [Apache License 2.0](LICENSE), unless a file explicitly states otherwise. Course data, adapters, and third-party components may have separate terms and will be documented explicitly.
