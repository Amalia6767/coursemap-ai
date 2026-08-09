# No-AI web mode

[Back to mode selection](../../README_en.md) | [简体中文](web_zh-CN.md)

**Status: local preview available.** No Codex, Claude, AI account, API key, Python, or terminal is required. Download the repository and open the page locally.

## Who it is for

- You do not use an AI coding tool.
- You do not want to install a development environment.
- You want a step-by-step interface for choosing courses, setting preferences, and comparing plans.

## Step 1: download

1. Open the [CourseMap AI repository](https://github.com/Amalia6767/coursemap-ai).
2. Choose **Code → Download ZIP**.
3. Extract the downloaded archive.

## Step 2: open the local page

Inside the extracted folder, find:

```text
apps/web/index.html
```

Double-click `index.html` to open it in your default browser.

## Step 3: choose a starting point

### First visit

Choose “Start demo.” It loads eight fictional courses and no real student information.

### Your own data

Choose “JSON / CSV” and import a public course file. At minimum:

- JSON must contain a `courses` array;
- CSV must contain `id` and `title` columns.

See the [data schema](../../skills/coursemap-ai/references/data-schema.md) for optional fields. Remove names, student IDs, personal email addresses, and other identifiers before importing.

## Step 4: complete the wizard

1. Mark required and confirmed courses as “Baseline / required.”
2. Keep possible electives as “Candidate.”
3. Adjust interests, capability goals, course count, credits, and weekly workload.
4. Choose “Generate portfolios.”
5. Compare Pareto options and export Markdown or JSON.

## Privacy design

- no login, analytics, or network requests;
- courses and preferences remain in the current tab's memory;
- closing or refreshing the page clears the session;
- “Clear this session” resets the page immediately;
- the repository contains only fictional demo data.

## Current limitations

- no automatic university-catalog import yet;
- no PDF or screenshot recognition yet;
- imports must already be structured as JSON or CSV;
- no automatic enrollment, seat sniping, or SIS login;
- schedules, eligibility, approvals, seats, and enrollment status still require official verification.

## Optional local server

Developers can run this from the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/apps/web/`. Regular users do not need this step.
