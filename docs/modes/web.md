# No-AI web mode

[Back to mode selection](../../README.md) | [简体中文](web_zh-CN.md)

**Status: planned; there is no public web app yet.** This page states the intended experience and development boundary so the CLI is not mistaken for the consumer product.

## Who it is for

- You do not use Codex, Claude Code, or another AI coding tool.
- You do not want to install Python or use a terminal.
- You want to open a page, enter information, and compare course portfolios.

## Planned flow

1. Open CourseMap AI without creating an account.
2. Choose the fictional demo or upload a public course CSV/JSON file.
3. Select required and already chosen courses.
4. Answer questions about interests, capability goals, time, and workload.
5. Select “Generate portfolios.”
6. Compare Pareto options and export Markdown or JSON.

## v0.2 acceptance criteria

- no AI account, API key, Python, or terminal required;
- the fictional demo works immediately;
- course and preference data is processed locally in the browser by default;
- CSV/JSON upload without logging in to a university system;
- visible conflicts, constraints, capability gain, redundancy, and trade-offs;
- clear persistence behavior before the page is refreshed or closed;
- one action to clear local data.

## Not included initially

- signing in to an SIS;
- automatic enrollment or seat sniping;
- bypassing prerequisites, approvals, or quotas;
- asserting official eligibility without source evidence;
- supporting every university in the first release.

## What to use now

Until the web app ships, use [AI assistant mode](ai-assistant.md) or [Developer CLI mode](cli.md). The CLI already provides the deterministic planning engine the future web experience will use.
