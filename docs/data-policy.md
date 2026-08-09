# Data Policy

CourseMap AI is designed around data minimization, explicit provenance, and a strict separation between planning data and official enrollment systems.

This document defines the repository's initial data-handling rules. It is a project policy, not a claim that every future institution exposes the same data or permits the same uses.

## 1. Allowed data sources

The project may process:

- public program and course catalogs;
- public class schedules and official enrollment guidance;
- synthetic fixtures created for tests and demonstrations;
- files a user is authorized to access and explicitly chooses to import locally;
- datasets whose licenses permit the intended use and redistribution.

Every imported or generated dataset should record, when available:

- source URL or source type;
- institution and academic term;
- retrieval or effective date;
- applicable license or terms;
- transformation version;
- confidence and known uncertainty.

## 2. Data that must not be committed

The following must never be added to the public repository:

- university usernames or passwords;
- access tokens, API keys, session cookies, or authentication headers;
- browser profiles or saved authenticated sessions;
- student numbers, personal email addresses, or other private identifiers;
- unredacted screenshots containing personal information;
- raw exports from authenticated systems when redistribution is not authorized;
- course data whose license or institutional terms prohibit publication;
- model prompts or logs containing private student information.

The repository `.gitignore` blocks common secret, browser-profile, database, and raw-import paths. Contributors remain responsible for inspecting every commit.

The quick start stores personal planning files under `.coursemap/`, which is ignored by Git. Files ending in `*.local.json` are ignored as an additional safe default. These protections reduce accidental commits but do not replace reviewing `git status` before publishing.

## 3. Official systems remain authoritative

CourseMap AI is a planning and decision-support project. It does not replace an institution's official catalog, program office, instructor approval process, student information system, or enrollment record.

The project must not:

- submit enrollment requests automatically in the initial scope;
- bypass prerequisites, approvals, quotas, or access controls;
- represent an LLM inference as official eligibility;
- describe stale or unverified information as current fact.

Plans should carry a verification checklist for facts that must be confirmed in official channels.

## 4. Local-first preference and portfolio state

Preference events, selected courses, constraints, and draft portfolios should be stored locally by default.

The local web preview keeps catalog, preference, and result data in the current browser tab's memory. It does not use analytics, remote APIs, cookies, or persistent browser storage. Refreshing, closing, or explicitly clearing the page removes the session.

If a future hosted service stores this information, it must document:

- the exact fields collected;
- the purpose and retention period;
- deletion and export controls;
- security protections;
- whether any external model provider receives the data.

## 5. LLM data minimization

Only the minimum information required for a semantic task should be sent to a model provider.

Before transmission, implementations should remove:

- names and student identifiers;
- account or enrollment details;
- unrelated conversation history;
- credentials and authenticated URLs;
- private documents not required for the task.

Deterministic checks must handle credits, time conflicts, known prerequisites, and formal rules. Model output should remain advisory and traceable to source evidence.

## 6. Demonstrations and screenshots

Public demos should use synthetic or explicitly licensed data. Screenshots must be reviewed for names, student numbers, email addresses, browser bookmarks, account details, tokens, and other identifying information before publication.

The original HKUST SIS screenshot used during early product analysis contains personal information and is intentionally excluded from this repository.

## 7. Institution adapters

Each adapter should document:

- its source and authorization model;
- whether authentication is required;
- fields collected and fields intentionally discarded;
- rate limits and update cadence;
- redistribution constraints;
- a safe fixture that does not contain real private data.

Authenticated scraping is not a default project capability. An adapter requiring login must be isolated, opt-in, local-only unless explicitly authorized, and must never commit its session state.

## 8. Incident reporting

If sensitive or unauthorized data is found in the repository:

1. stop further redistribution;
2. notify the maintainers privately;
3. revoke exposed credentials immediately;
4. remove the material from the current tree and, when necessary, repository history;
5. document remediation without repeating the sensitive value.

Security contact details will be added before the project accepts external user data or operates a hosted service.
