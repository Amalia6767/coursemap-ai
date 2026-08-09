# AI assistant mode

[Back to mode selection](../../README_en.md) | [简体中文](ai-assistant_zh-CN.md)

**Status: available.** The Codex installation flow is verified. Claude Code uses the same Agent Skills `SKILL.md` structure with a different installation directory and invocation syntax.

## Who it is for

- You already use Codex or Claude Code.
- You want to discover preferences through conversation.
- You want AI explanations while deterministic scripts check time, credits, and constraints.

## Use with Codex

### 1. Install

Start a Codex task and send:

```text
Install the CourseMap AI Skill from
https://github.com/Amalia6767/coursemap-ai/tree/main/skills/coursemap-ai
```

After installation succeeds, `$coursemap-ai` is available in your next message.

### 2. Run the fictional demo

```text
Use $coursemap-ai with the bundled fictional catalog and profile.
Explain why courses are excluded and compare portfolios with different trade-offs.
```

### 3. Analyze your own courses

Attach a public catalog or a redacted CSV/JSON file, then send:

```text
Use $coursemap-ai to analyze the attached course information.
Map the course space and ask about my preferences before ranking anything.
Compare portfolios using timetable, credits, workload, capability gain, and redundancy.
Mark uncertain prerequisites or eligibility as requiring official verification.
```

## Use with Claude Code

### 1. Download the repository

```bash
git clone https://github.com/Amalia6767/coursemap-ai.git
cd coursemap-ai
```

### 2. Install as a personal Skill

```bash
mkdir -p ~/.claude/skills
cp -R skills/coursemap-ai ~/.claude/skills/coursemap-ai
```

Restart Claude Code if this is the first time `~/.claude/skills/` has been created. See Claude Code's official [skills documentation](https://code.claude.com/docs/en/skills).

### 3. Invoke it

```text
/coursemap-ai Run the complete course-planning workflow with the bundled fictional data.
```

## Other AI assistants

The `SKILL.md` follows the general Agent Skills structure, but this project has not yet tested Cursor, Gemini CLI, or every other assistant. Tools that can read a Skill directory and execute local Python scripts may work; do not assume full compatibility until the project marks them as verified.

## What you receive

- a topic and capability map;
- baseline capability coverage;
- deterministic conflict and constraint explanations;
- several Pareto portfolios with trade-offs;
- an official-system verification checklist.

## Privacy boundary

Never send names, student IDs, passwords, cookies, tokens, or unredacted SIS screenshots. Content sent to an AI assistant is handled according to that service and account's privacy settings. Provide only the redacted information required for planning.
