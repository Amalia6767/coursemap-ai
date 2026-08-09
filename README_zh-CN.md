# CourseMap AI

[English](README.md) | [简体中文](README_zh-CN.md)

> 先探索，再决定。

CourseMap AI 是一个开源的 AI 辅助课程探索与课程组合规划项目。

大多数选课工具都从学生已经知道自己想学什么开始。CourseMap AI 将起点提前：帮助学生探索完整的课程空间，在比较中逐渐认识自己的偏好，并构建一个整体价值高于若干单独相关课程的课程组合。

**当前状态：** v0.1 可执行版本。它可以安装为 Codex Skill，也可以作为不联网的 Python 工具运行。内置演示完全使用虚构数据。

## 先看懂：它现在是什么？

CourseMap AI 目前**不是网页、手机 App 或学校官方选课系统**。它包含两种使用方式：

| 你的情况 | 推荐方式 |
|---|---|
| 正在使用 Codex，希望用自然语言探索和比较课程 | 方法 A：安装 Codex Skill |
| 只想先看看效果 | 安装后运行内置虚构演示 |
| 熟悉终端，希望所有规划数据留在本机 | 方法 B：运行离线 Python 工具 |

大多数用户从方法 A 开始即可，不需要先学 Python，也不需要学校账号。

## 方法 A：在 Codex 中使用（推荐）

### 第 1 步：让 Codex 安装 Skill

打开 Codex，新建一个任务，复制下面这句话发送：

```text
请从 https://github.com/Amalia6767/coursemap-ai/tree/main/skills/coursemap-ai
安装 CourseMap AI Skill。
```

Codex 会从公开 GitHub 仓库安装它。看到安装成功后，在下一条消息中就可以使用 `$coursemap-ai`。

### 第 2 步：先运行虚构演示

复制下面这句话发送：

```text
使用 $coursemap-ai。先用内置的虚构课程和虚构 profile 做一次完整演示，
告诉我课程为什么被排除，并比较几个不同取舍的课程组合。
```

你应该会看到：

- 当前课程组合已经覆盖的能力；
- 因时间冲突或资格限制而被排除的课程；
- 多个 Pareto 课程组合，而不是一个不透明的唯一排名；
- 每个组合的兴趣匹配、能力增量、重复度、学分和每周负荷；
- 最后仍需在学校官方系统中核实的事项。

### 第 3 步：分析自己的课程

准备学校公开课程目录，或已经脱敏的 CSV/JSON 文件，然后发送：

```text
使用 $coursemap-ai 分析我附上的课程资料。
先整理课程地图并询问我的偏好，不要直接生成 Top 10。
比较课程组合时，请检查时间、学分、工作量、能力增量和重复度。
不确定的资格或先修条件必须标为“需要官方核实”。
```

如果你还没有 CSV/JSON，可以先提供公开课程页面或复制公开课程描述，让 Codex 按[数据格式说明](skills/coursemap-ai/references/data-schema.md)整理。当前版本不会自动登录或读取学校 SIS。

## 方法 B：在电脑上离线运行

适合熟悉终端、希望课程 profile 与结果只保存在本机的用户。需要 Git 和 Python 3.9 或更高版本，不需要 API Key。

### 第 1 步：下载并进入项目

```bash
git clone https://github.com/Amalia6767/coursemap-ai.git
cd coursemap-ai
```

不使用 Git 也可以点击 GitHub 页面上的 **Code → Download ZIP**，解压后在终端进入该目录。

### 第 2 步：运行虚构演示

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py --demo --format markdown
```

这条命令不会读取你的学校账号或个人选课数据。

### 第 3 步：创建只保存在本地的数据副本

```bash
mkdir -p .coursemap
cp skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
cp skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
```

按照[数据格式说明](skills/coursemap-ai/references/data-schema.md)修改这两个副本，然后运行：

```bash
python3 skills/coursemap-ai/scripts/plan_courses.py \
  --courses .coursemap/courses.json \
  --profile .coursemap/profile.json \
  --format markdown \
  --output .coursemap/plan.md
```

结果会写入 `.coursemap/plan.md`。`.coursemap/` 和 `*.local.json` 已被 Git 忽略，正常提交不会公开其中的课程、课表或偏好。

记录一次新的探索反馈：

```bash
python3 skills/coursemap-ai/scripts/record_preference.py .coursemap/profile.json \
  --course-id "DES 220" --reaction like --reason "喜欢动手完成 studio 项目"
```

上面的命令适用于 macOS 和 Linux。在 Windows PowerShell 中，通常使用 `py` 代替 `python3`，并用下面的命令创建本地副本：

```powershell
New-Item -ItemType Directory -Force .coursemap
Copy-Item skills/coursemap-ai/assets/demo-courses.json .coursemap/courses.json
Copy-Item skills/coursemap-ai/assets/demo-profile.json .coursemap/profile.json
py skills/coursemap-ai/scripts/plan_courses.py --courses .coursemap/courses.json --profile .coursemap/profile.json --format markdown --output .coursemap/plan.md
```

## 隐私与使用边界

- 仓库只包含虚构演示数据，不包含维护者或任何真实学生的选课信息。
- 不要提交或发送姓名、学号、密码、Cookie、Token、个人邮箱或未经脱敏的登录后系统截图。
- 离线 Python 工具在本机处理文件；使用 Codex 时，你发送的内容会按你的 Codex 服务与隐私设置处理，因此仍应先脱敏并只提供完成任务必需的信息。
- CourseMap AI 只负责探索与规划，不会自动选课，也不能替代学校对时间、学分、资格、审批和最终 enrollment 状态的确认。

## 问题

学生很少带着完整且稳定的偏好进入选课系统。许多偏好是在接触陌生课程、比较不同取舍，以及理解必修课已经覆盖了什么之后才逐渐形成的。

现有工具通常很擅长以下两类任务之一：

- 找出与学生已表达兴趣相似的课程；
- 把已经选定的课程排成不冲突的课表。

但这两类工具仍然没有回答两个重要问题：

1. 如果学生在看到某类课程之前根本不知道它存在，系统如何帮助其发现新的兴趣？
2. 一门课程能为学生已经确定的课程组合增加什么？

CourseMap AI 将选课视为一个有人参与决策的探索与课程组合优化问题。

## 核心思想

传统推荐系统估算：

```text
Score(course | user_profile)
```

CourseMap AI 评估：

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

好的选修课不只是学生喜欢的课程，还应该为其现有课程组合带来有意义、可解释的新增价值。

## 产品流程

```text
发现 → 探索 → 组合 → 优化 → 决策
```

### 1. 发现

把课程空间整理成可浏览的地图。系统只执行有明确证据支持的硬排除，例如无法解决的时间冲突、课程层级不符或明确的选课资格限制。

这一阶段的目标不是生成 Top 10，而是让学生看见学校实际提供了什么。

### 2. 探索

展示具有代表性的课程，把用户反应、课程间比较、新出现的兴趣和明确拒绝记录为事件。

偏好模型会随探索不断更新。展示策略会刻意混合：

- 利用：符合当前偏好的课程；
- 探索：可能帮助用户发现新方向的课程。

### 3. 组合

把必修课和已经选定的课程映射到能力、主题及负荷信号。在评估下一门选修课之前，先识别当前组合的覆盖、重复和关键缺口。

### 4. 优化

把学习价值与确定性约束、现实成本共同纳入计算：

- 上课时间和 section 冲突；
- 学分与已知资格规则；
- 课程负荷结构；
- 校区切换和通勤；
- 审批要求与信息不确定性。

### 5. 决策

系统不输出一个不透明的唯一优胜方案，而是给出若干互不支配的方案，例如：

- 能力增量最大；
- 兴趣匹配最高；
- 通勤成本最低；
- 学期负荷最均衡；
- 资格与审批风险最低。

每个方案都必须解释获得了什么、牺牲了什么，以及哪些信息仍需要核实。

## 与现有工具的区别

| 工具类型 | 通常解决的问题 | CourseMap AI 增加的能力 |
|---|---|---|
| 课程目录 | 学校有哪些课程？ | 可浏览的主题与能力地图 |
| 课程推荐系统 | 哪些课程与我表达的兴趣相似？ | 在探索过程中逐渐形成偏好 |
| 培养方案工具 | 哪些课程满足毕业要求？ | 能力覆盖与课程重复判断 |
| 课表工具 | 哪些 section 不冲突？ | 把课程选择和现实取舍一并优化 |
| CourseMap AI | 这个学生接下来应该探索和组合什么？ | 课程组合边际价值与 Pareto 方案 |

CourseMap AI 不会取代学校的正式选课系统。它负责生成有证据支持的候选方案和核验清单；正式选课仍然在学校官方系统中完成。

## v0.1 可执行验证

当前 Skill 已经实现一条完整、可测试的产品闭环：

```text
加载标准化学期课程目录
→ 生成课程地图
→ 收集探索反馈
→ 更新 PreferenceState
→ 加入必修课和已选课程
→ 评估能力边际价值与重复度
→ 输出三个可解释的课程组合
→ 生成官方系统核验清单
```

### 已实现

- 带数据来源记录的统一 course/section schema；
- 合成演示数据集；
- 课程主题与能力地图；
- 只追加的偏好事件与可复现的偏好状态；
- 当前课程组合的 `CapabilityProfile`；
- 可解释的边际价值向量；
- 确定性的时间冲突引擎；
- Pareto 候选方案生成；
- 不确定性展示与核验清单。

学校专用 adapter（包括面向 HKUST 公开数据的 adapter）仍属于后续工作。

### 范围外

- 自动提交选课；
- 保存学校账号、Cookie 或浏览器 profile；
- 抢课或绕过审批要求；
- 根据 LLM 回答判定正式选课资格；
- 一开始就覆盖大量学校；
- 必须连接在线模型才能通过的测试；
- 不可解释的统一课程总分。

## v0.1 架构

```text
学校数据适配器
        ↓
统一 Schema + 数据来源
        ↓
确定性约束
        ↓
语义能力提取
        ↓
动态偏好状态
        ↓
课程组合评估器
        ↓
Pareto 优化器
        ↓
可解释方案 + 官方系统核验清单
```

LLM 可以理解自然语言、提出语义标签并解释结构化结果，但它不是学分、冲突、先修条件、选课资格或正式选课状态的事实来源。

## 仓库结构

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

## HKUST 首个验证环境

HKUST 是计划中的首个验证环境，但这不代表任何校方合作、授权或背书。

学校官方 SIS 将 Search、Plan、Enroll、Enrollment Summary 和 My Academics 分为不同阶段。该系统是正式选课事务的事实来源。CourseMap AI 聚焦这些操作之前的工作：探索课程、比较选择、构建课程组合，以及为 validation 做准备。

首版数据工作将采用公开课程目录、合成测试数据或用户明确授权的导入方式。项目不会向仓库提交个人截图或需要登录才能访问的 SIS 数据。

相关官方来源：

- [HKUST 研究生课程与培养方案目录](https://prog-crs.hkust.edu.hk/pgprog)
- [HKUST Academic Registry 选课信息](https://registry.hkust.edu.hk/resource-library/class-enrollment-pg)

## 参考项目

初始设计参考了：

- [NUSMods](https://github.com/nusmodifications/nusmods)：可持续的课程数据和课表基础设施；
- [Prospectus](https://github.com/srivardhansajja/prospectus)：课程探索、先修关系图、wishlist 和学期规划；
- [THU Course Pilot](https://github.com/brightcolin/thu-course-pilot)：自然语言约束和基于工具的排课；
- [class-arrange](https://github.com/RaymondzyLei/class-arrange)：确定性排课、学期快照和更新对账。

这些项目的许可证差异很大。除非依赖项拥有明确兼容的许可证并保留所需署名，否则 CourseMap AI 将采用独立实现。完整分析见[竞品与技术拆解](docs/competitive-analysis.md)。

## 设计原则

1. **先探索，再排名。** 意外发现是产品目标，而不是推荐噪音。
2. **偏好是状态，不是静态资料字段。** 每次变化都应能追溯到用户反馈。
3. **优化课程组合，而不是孤立课程。** 重复和互补同样重要。
4. **区分事实与解释。** 数据来源和不确定性必须保持可见。
5. **硬规则使用确定性代码。** LLM 输出不能让一门课获得正式选课资格。
6. **展示取舍。** 不把价值判断隐藏在一个总分里。
7. **尊重学校系统边界。** 正式选课系统始终是 enrollment 的事实来源。
8. **默认保护学生数据。** 优先使用本地状态和合成演示数据。

## 路线图

- [x] 确定统一课程 Schema
- [x] 加入合成课程目录
- [x] 实现确定性时间冲突引擎
- [x] 加入只追加的偏好事件与本地记录命令
- [x] 实现能力覆盖与课程重复判断
- [x] 实现边际价值向量
- [x] 生成 Pareto 课程组合
- [x] 构建第一个“发现 → 探索 → 组合”工作流
- [ ] 实现 HKUST 公开数据 adapter
- [x] 发布可复现的 v0.1 命令行 walkthrough

## 研究记录

支持当前定位的证据、技术比较、维护状态与许可证限制记录在 [`docs/competitive-analysis.md`](docs/competitive-analysis.md) 中。数据处理规则见 [`docs/data-policy.md`](docs/data-policy.md)。

## 免责声明

CourseMap AI 是独立的课程规划项目，与 HKUST、NUS、清华大学、中国科学技术大学及其选课系统不存在隶属、合作或背书关系。课程信息、选课资格、审批要求、上课时间和正式选课状态必须通过学校官方渠道核实。

## 许可证

除非文件中另有说明，项目代码与文档采用 [Apache License 2.0](LICENSE)。课程数据、adapter 与第三方组件可能受不同条款约束，并将分别明确说明。
