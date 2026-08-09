# 开发者 CLI 模式

[返回模式选择](../../README_zh-CN.md) | [English](cli.md)

**状态：可用。** 需要 Python 3.9 或更高版本，只使用标准库，不需要 API Key。

## 适合谁

- 熟悉终端；
- 希望离线运行；
- 想集成、测试或继续开发 CourseMap AI。

## 1. 下载项目

```bash
git clone https://github.com/Amalia6767/coursemap-ai.git
cd coursemap-ai
```

也可以使用 GitHub 的 **Code → Download ZIP**。

## 2. 运行虚构演示

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py --demo --format markdown
```

演示不会读取学校账号或真实个人信息。

## 3. 创建本地数据副本

```bash
mkdir -p .coursemap
cp skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
cp skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
```

按照[数据格式说明](../../skills/coursemap-ai/references/data-schema.md)修改副本，然后运行：

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py \
  --courses .coursemap/courses.json \
  --profile .coursemap/profile.json \
  --format markdown \
  --output .coursemap/plan.md
```

结果位于 `.coursemap/plan.md`。`.coursemap/` 和 `*.local.json` 已被 Git 忽略。

## 4. 记录偏好事件

```bash
python3 skills/coursemap-ai/scripts/record_preference.py .coursemap/profile.json \
  --course-id "DES 220" --reaction like --reason "喜欢动手完成 studio 项目"
```

## Windows PowerShell

使用 `py` 代替 `python3`：

```powershell
New-Item -ItemType Directory -Force .coursemap
Copy-Item skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
Copy-Item skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
py skills/coursemap-ai/scripts/plan_courses.py --courses .coursemap/courses.json --profile .coursemap/profile.json --format markdown --output .coursemap/plan.md
```

## 验证开发环境

```bash
python3 -m unittest discover -s skills/coursemap-ai/tests -v
```
