# AI 助手模式

[返回模式选择](../../README_zh-CN.md) | [English](ai-assistant.md)

**状态：可用。** Codex 安装流程已经验证；Claude Code 使用同一套 Agent Skills `SKILL.md` 结构，但安装目录与调用语法不同。

## 适合谁

- 已经在使用 Codex 或 Claude Code；
- 希望通过对话逐步发现偏好；
- 希望 AI 解释课程组合，但让确定性脚本检查时间、学分和限制。

## 在 Codex 中使用

### 1. 安装

新建 Codex 任务并发送：

```text
请从 https://github.com/Amalia6767/coursemap-ai/tree/main/skills/coursemap-ai
安装 CourseMap AI Skill。
```

安装完成后，下一条消息即可使用 `$coursemap-ai`。

### 2. 运行虚构演示

```text
使用 $coursemap-ai。用内置的虚构课程和虚构 profile 做完整演示，
解释课程被排除的原因，并比较不同取舍的课程组合。
```

### 3. 分析自己的课程

附上学校公开课程目录或已经脱敏的 CSV/JSON，然后发送：

```text
使用 $coursemap-ai 分析附件中的课程资料。
先整理课程地图并询问我的偏好，不要直接生成 Top 10。
比较组合时检查时间、学分、工作量、能力增量和重复度。
不确定的先修条件或资格必须标为“需要官方核实”。
```

## 在 Claude Code 中使用

### 1. 下载仓库

```bash
git clone https://github.com/Amalia6767/coursemap-ai.git
cd coursemap-ai
```

### 2. 安装为个人 Skill

```bash
mkdir -p ~/.claude/skills
cp -R skills/coursemap-ai ~/.claude/skills/coursemap-ai
```

如果这是第一次创建 `~/.claude/skills/`，请重新启动 Claude Code。Claude Code 官方说明见 [Extend Claude with skills](https://code.claude.com/docs/en/skills)。

### 3. 调用

```text
/coursemap-ai 使用内置虚构数据演示完整课程规划流程。
```

## 其他 AI 助手

`SKILL.md` 遵循 Agent Skills 的通用结构，但本项目尚未逐一验证 Cursor、Gemini CLI 等工具。支持读取 Skill 文件和运行本地 Python 脚本的助手可以尝试使用；在 README 标记为已验证之前，不应假定完整兼容。

## 你会得到什么

- 课程主题与能力地图；
- 当前必修和已选课程的能力覆盖；
- 确定性的时间冲突与限制说明；
- 多个 Pareto 组合及其取舍；
- 需要回到学校官方系统核实的清单。

## 隐私边界

不要发送姓名、学号、密码、Cookie、Token 或未经脱敏的 SIS 截图。使用 AI 助手时，发送的内容会按相应服务及账户的隐私设置处理。只提供完成规划所必需且已经脱敏的信息。
