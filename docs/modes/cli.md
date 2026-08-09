# Developer CLI mode

[Back to mode selection](../../README_en.md) | [简体中文](cli_zh-CN.md)

**Status: available.** Requires Python 3.9 or later, uses only the standard library, and needs no API key.

## Who it is for

- You are comfortable with a terminal.
- You want offline execution.
- You want to integrate, test, or extend CourseMap AI.

## 1. Download

```bash
git clone https://github.com/Amalia6767/coursemap-ai.git
cd coursemap-ai
```

You can also use GitHub's **Code → Download ZIP** option.

## 2. Run the fictional demo

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py --demo --format markdown
```

The demo does not access a university account or real personal information.

## 3. Create local data copies

```bash
mkdir -p .coursemap
cp skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
cp skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
```

Edit the copies using the [data schema](../../skills/coursemap-ai/references/data-schema.md), then run:

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py \
  --courses .coursemap/courses.json \
  --profile .coursemap/profile.json \
  --format markdown \
  --output .coursemap/plan.md
```

The result is stored in `.coursemap/plan.md`. `.coursemap/` and `*.local.json` are ignored by Git.

## 4. Record a preference event

```bash
python3 skills/coursemap-ai/scripts/record_preference.py .coursemap/profile.json \
  --course-id "DES 220" --reaction like --reason "hands-on studio work"
```

## Windows PowerShell

Use `py` instead of `python3`:

```powershell
New-Item -ItemType Directory -Force .coursemap
Copy-Item skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
Copy-Item skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
py skills/coursemap-ai/scripts/plan_courses.py --courses .coursemap/courses.json --profile .coursemap/profile.json --format markdown --output .coursemap/plan.md
```

## Validate a development checkout

```bash
python3 -m unittest discover -s skills/coursemap-ai/tests -v
```
