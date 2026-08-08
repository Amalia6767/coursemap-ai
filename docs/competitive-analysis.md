# CourseMap AI 竞品与技术拆解

> 调研日期：2026-08-08
>
> 项目阶段：GitHub pre-alpha / 仓库搭建前
>
> 研究对象：NUSMods、Prospectus、THU Course Pilot、class-arrange，以及用户提供的 HKUST SISPROD Class Search 截图

## 1. 结论先行

CourseMap AI 不应该再做一个“课程搜索器 + 冲突课表”，也不应该把 LLM 包装在传统推荐系统外面。

四个项目已经分别证明了以下能力：

- **NUSMods**：课程目录、搜索、公开数据 API、课表构建可以成为长期维护的校园基础设施。
- **Prospectus**：课程搜索、先修关系图、wishlist、taken courses 和 semester planner 可以组成连贯的探索体验。
- **THU Course Pilot**：LLM 适合把自然语言转成课程、时间和教师等结构化约束，再调用确定性排课工具。
- **class-arrange**：学期数据同步、时间冲突、组合枚举、校区偏好、培养方案和变更感知可以在浏览器侧完成得非常扎实。

公开资料中仍未看到这四个项目把以下两点作为核心产品模型：

1. **偏好是在浏览课程空间时逐步形成的，而不是注册时一次性填写的静态画像。**
2. **候选课应按它对“必修课 + 已选课”组合产生的边际价值评价，而不是只按单课相似度排序。**

因此，CourseMap AI 的差异化定义应是：

> An AI-assisted curriculum discovery and portfolio planning system that learns preferences through exploration and evaluates courses by their marginal value to the learner's existing curriculum.

这是一项基于当前公开文档和代码结构的差异化判断，不是“GitHub 上绝对没有同类项目”的排他性声明。

## 2. 比较口径

本次拆解统一考察六组问题：

1. **用户从哪里开始**：已知课程、关键词、wishlist，还是未知课程空间？
2. **系统优化什么**：单课兴趣、无冲突 section、毕业路径，还是整个课程组合？
3. **偏好如何表示**：固定筛选器、自然语言约束，还是可演化状态？
4. **数据如何进入系统**：公开 API、爬虫、登录后同步、静态文件或数据库？
5. **LLM 与算法如何分工**：语义理解、规则判断、组合搜索和解释分别由谁负责？
6. **能否合法复用**：许可证、数据政策与维护状态是否支持直接借鉴？

矩阵中的符号含义：

- `✓`：公开 README、架构文档或代码明确支持
- `△`：部分支持，或只在相邻功能中体现
- `—`：本次公开资料中没有证据，不代表绝对不存在

## 3. 产品能力矩阵

| 能力 | NUSMods | Prospectus | THU Course Pilot | class-arrange | CourseMap AI 目标 |
|---|---:|---:|---:|---:|---:|
| 课程目录与搜索 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 课程详情聚合 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 先修 / 后续关系图 | — | ✓ | — | △ | △ |
| Wishlist / Taken 状态 | △ | ✓ | △ | ✓ | ✓ |
| 时间冲突检测 | ✓ | △ | ✓ | ✓ | ✓ |
| 多个可行课表 | △ | △ | ✓ | ✓ | ✓ |
| 自然语言约束 | — | — | ✓ | — | ✓ |
| 课程空间的主动探索 | △ | ✓ | △ | △ | ✓ |
| 探索/利用比例控制 | — | — | — | — | ✓ |
| 动态偏好形成 | — | — | △ | △ | ✓ |
| 课程能力图谱 | — | — | — | — | ✓ |
| 组合边际价值 | — | — | — | — | ✓ |
| 通勤 / 校区成本 | — | — | △ | ✓ | ✓ |
| Workload 结构 | — | — | △ | △ | ✓ |
| 审批 / 资格不确定性 | — | — | — | △ | ✓ |
| Pareto 多方案解释 | — | — | △ | △ | ✓ |

## 4. 技术与复用矩阵

| 项目 | 数据层 | 应用层 | 核心求解方式 | 维护信号（截至调研日） | 许可证与复用判断 |
|---|---|---|---|---|---|
| NUSMods | 定时抓取 → JSON/CDN；公开 API；ElasticSearch | React、Redux、TypeScript、Node serverless | 课程搜索、课表状态与前端冲突/布局 | 活跃；[2026-08-03 仍有提交](https://github.com/nusmodifications/nusmods/commit/96da9d56caf5898c8a270bdd3a96743f1f85f0f9) | [MIT](https://github.com/nusmodifications/nusmods/blob/master/LICENSE)，可在保留声明前提下复用 |
| Prospectus | UIUC Course Explorer XML/API + GPA/先修数据 → MySQL | React、Express、MySQL、GCP | README 称 wishlist 推荐由 stored procedure 完成 | 最后公开提交为 [2021-08-09](https://github.com/srivardhansajja/prospectus/commit/d54f358d5236a612f484316c7830a2472caa21e6)；托管站已下线 | `package.json` 声明 MIT，但仓库根目录没有标准 LICENSE 文件；复用前应向作者确认 |
| THU Course Pilot | 本地 SQLite；公开仓库仅含虚拟数据 | FastAPI + OpenAI-compatible function calling + 原生 SPA | 位掩码冲突检测、回溯、三阶段求解 | 完成的比赛项目；[README 明确不再积极维护](https://github.com/brightcolin/thu-course-pilot#readme) | [明确没有开源许可证](https://github.com/brightcolin/thu-course-pilot#copyright)，只能研究，不复制实现 |
| class-arrange | Playwright 登录同步 + Python 归一化 → 分学期 JSON/diff | React 19、TypeScript、Vite、Ant Design、Web Worker | section 组合枚举、冲突与偏好排序 | 活跃；[2026-08-07 更新 Fall 数据](https://github.com/RaymondzyLei/class-arrange/commit/a6f3f1126ca24271a3f5912e27aee5b48d7c4bcc) | [核心代码仅限个人、非商业 USTC 使用；部分爬虫为 AGPL-3.0](https://github.com/RaymondzyLei/class-arrange/blob/main/LICENSE)，不适合直接复制到通用项目 |

## 5. 四个项目逐项拆解

### 5.1 NUSMods

仓库：[nusmodifications/nusmods](https://github.com/nusmodifications/nusmods)

#### 产品定位

NUSMods 是面向 NUS 的课程目录、课程搜索和 timetable builder。README 称其每学期服务超过 30,000 名学生，并提供公共 API 和课表导出服务。它解决的是高频、确定性很强的基础工作：

```text
知道或找到课程
→ 查看开课与班次
→ 选择 section
→ 形成无冲突课表
→ 分享 / 导出
```

#### 技术架构

[官方架构文档](https://github.com/nusmodifications/nusmods/blob/master/ARCHITECTURE.md)体现了非常清晰的志愿者项目原则：尽量简单、易于贡献、开放数据、减少有状态服务器和数据库。

- Monorepo / pnpm workspace
- React + Redux + TypeScript 单页应用
- Node.js + Vercel serverless 处理少量后端任务
- ElasticSearch 负责课程和地点搜索
- 定时任务抓取 NUS 数据并生成 JSON
- JSON 通过 CDN 分发，浏览器积极缓存
- 独立 `/packages` 用于复用公共能力

#### 最值得借鉴

1. **数据产品先于 AI 产品**：稳定的课程 schema、更新流水线和 API 才是长期价值。
2. **按学校做 adapter，而不是把学校字段写死进核心模型。**
3. **静态 JSON + 浏览器缓存**适合读多写少的课程目录，能降低早期部署成本。
4. **packages 分层**值得直接采用：schema、constraint engine、ranking 和 adapters 应互相解耦。
5. README 必须让贡献者快速理解数据从哪里来、何时更新、怎样验证。

#### 不应照搬

- NUSMods 的主流程仍假设用户能够通过目录或搜索找到想上的课程。
- 它的核心对象是“课程和课表”，不是“个人能力组合”。
- 成熟系统积累的 Webpack、class component 和历史迁移成本不适合一个新仓库。

#### 对 CourseMap AI 的启示

CourseMap AI 可以把 NUSMods 类型的 catalog/timetable 层当作基础设施，但产品入口应提前到“我还不知道有哪些值得学的课”。

### 5.2 Prospectus

仓库：[srivardhansajja/prospectus](https://github.com/srivardhansajja/prospectus)

#### 产品定位

Prospectus 把 UIUC 课程搜索、先修/后续关系图、GPA、wishlist、taken courses 和 semester planner 放到同一体验里。其典型链路是：

```text
搜索 / 浏览课程
→ 查看关系图和课程详情
→ 加入 wishlist 或标记 taken
→ 放入未来学期
→ 基于 wishlist 获得相关课程推荐
```

相较纯课表工具，它更接近 CourseMap AI 的 Discover / Explore 阶段。

#### 技术架构

根据[项目 README](https://github.com/srivardhansajja/prospectus#readme)：

- React 前端
- Express 后端
- MySQL 数据库
- Google 登录与大学域名校验
- 部署目标为 Google Cloud Platform
- Node 脚本遍历 UIUC Course Explorer XML
- 合并课程信息、GPA、先修关系与 description word frequency
- 推荐逻辑由 MySQL stored procedure 承担，但 README 没有给出足够算法细节

#### 最值得借鉴

1. **把课程关系图放在探索界面，而不是藏在课程详情末尾。**
2. `wishlist`、`taken`、`planned` 是三个不同状态，不应压缩成一个“喜欢”。
3. 课程详情可以聚合多源数据，但每个字段应保留 provenance。
4. 学期规划与探索之间应能无缝跳转。

#### 局限与风险

- 推荐仍以 wishlist 为主要输入，更接近“喜欢 A → 推荐相关 B”。
- 没有公开证据表明它会计算课程加入现有组合后的边际能力增量。
- 项目自 2021 年后没有公开提交，托管演示已下线。
- `package.json` 虽标注 MIT，但根目录没有标准 LICENSE；不要直接复制代码，除非作者确认授权。

#### 对 CourseMap AI 的启示

保留 Prospectus 的状态和探索链路，但把推荐从“相关课程”升级为：

```text
interest relevance
+ capability novelty
+ portfolio complementarity
+ exploration value
- redundancy
```

### 5.3 THU Course Pilot / 问道未央

仓库：[brightcolin/thu-course-pilot](https://github.com/brightcolin/thu-course-pilot)

#### 产品定位

用户用自然语言描述课程、不可上课时间、教师/地点/时段偏好；Agent 搜课、提取约束、检测冲突并生成多个候选课表。

#### 技术架构

[README 的架构说明](https://github.com/brightcolin/thu-course-pilot#architecture)和公开源码显示：

```text
FastAPI
└─ LLM Agent / function calling
   ├─ Session Manager
   ├─ Course tools
   ├─ Three-phase Scheduler
   ├─ bitmask collision detection
   └─ SQLite virtual demo data
```

求解器用回溯搜索 section 组合，用位掩码处理节次冲突；三阶段策略依次尝试完整约束、放松禁止时段、再生成部分方案。测试覆盖搜索、session、排课阶段、Agent tools、冲突和 API，默认测试不调用真实模型。

#### 最值得借鉴

1. **LLM 只负责把自然语言转成工具参数。**
2. 硬约束、软偏好、课程状态和 session 应显式分开。
3. 冲突判断和组合搜索必须是可测试的确定性代码。
4. 测试不依赖在线模型，保证 CI 可重复。
5. 用户应明确决定冲突课程的取舍，Agent 不应悄悄删课。

#### 需要修正的产品张力

项目源码中存在一个值得警惕的张力：Agent 提示强调“不要自行删除冲突课程”，但求解器又设计了自动约束松弛和贪心舍弃阶段。CourseMap AI 应建立更严格的决策契约：

- 可以自动求出放松约束后的候选方案；
- 必须明确标记放松了什么；
- 不得把放松后的方案描述为满足原要求；
- 删除课程、突破资格限制或改变用户明确价值偏好必须由用户确认。

#### 局限与许可

- 项目聚焦“已知想选什么以后如何排”，没有形成课程空间探索模型。
- README 明确项目不再积极维护、不提供生产服务。
- 仓库没有开源许可证。可以研究思想和公开接口，但不能复制、修改或再发布代码。

### 5.4 class-arrange

仓库：[RaymondzyLei/class-arrange](https://github.com/RaymondzyLei/class-arrange)

#### 产品定位

这是四个项目中确定性排课和数据维护最值得研究的近期实现。功能覆盖：

- 多维课程筛选
- section 时间冲突与真实周次布局
- 多方案和无冲突组合枚举
- 自定义“有事”时段
- 空出半天、减少早八、校区规避等排序偏好
- 培养方案辅助
- 收藏、分享、导出和本地持久化
- 学期课程变更感知和受影响方案对账

#### 技术架构

根据[项目 README](https://github.com/RaymondzyLei/class-arrange#技术栈)：

- React 19 + TypeScript + Vite + Ant Design
- Context + reducer 管理浏览器状态
- Web Worker 执行组合排课，避免阻塞 UI
- 按学期拆分 `courses.json` 和 `updates.json`
- `revision` 内容哈希与 added/removed/modified diff
- Python 数据管线负责课程、培养方案、评分的采集和归一化
- Playwright 在用户登录后同步受保护的教务数据
- 本地方案按学期命名空间保存到 `localStorage`

#### 最值得借鉴

1. **数据 schema 需要版本号、revision 和更新 diff。**
2. 个人方案必须能与最新课程数据对账，而不是静默失效。
3. 组合枚举放入 Worker，UI 与求解器通过明确 protocol 交互。
4. 校区切换、早八和自定义占位属于排序目标，不应被藏成备注。
5. 学期数据、个人状态和分享快照都应有独立版本。

#### 不应直接复用

项目核心代码使用自定义的“个人、非商业、仅限 USTC”许可证；评分爬虫中的特定文件受 AGPL-3.0 约束。CourseMap AI 若目标是通用开源项目，不应直接复制核心实现。

可采用的方式是：

- 只借鉴公开描述的架构模式；
- 根据自身 schema 和测试从零实现；
- 或在需要复用时先获得作者明确授权。

#### 对 CourseMap AI 的启示

class-arrange 可以成为 CourseMap AI 的 deterministic planning benchmark。CourseMap AI 的创新重点应放在它之前：课程地图、偏好形成、能力覆盖与组合边际价值。

## 6. HKUST 现有平台：产品切入点与边界

用户提供的截图来自 `sisprod.psft.ust.hk / Class Search`。截图中可观察到：

- 顶部工作流分为 `Search`、`Plan`、`Enroll`、`Enrollment Summary`、`My Academics`；
- Search 页面以 Institution、Term、Course Subject、Course Number、Course Career、Open Classes Only 等字段为入口；
- 页面要求至少填写两个条件，或至少填写 Course Subject；
- 这是典型的 **known-item search + enrollment transaction** 界面。

官方 Academic Registry 也说明，HKUST 的 SIS 支持 Validation、Enrollment 和 Add/Drop，并在特殊选课情形下处理 instructor/program office approval。2026/27 秋季新 PG 的官方通知给出 8 月 21 日开始 validation、8 月 25 日开始 enrollment：[HKUST New PG Fall 2026-27 notice](https://registry.hkust.edu.hk/sites/default/files/2026-07/Class_note_new.pdf)。课程与培养方案另有公开的 [Program & Course Catalog](https://prog-crs.hkust.edu.hk/pgprog)。

### 截图暴露的产品机会

SIS 很适合完成“我知道课程号以后”的操作，但不擅长：

- 告诉学生完整课程空间中有哪些主题；
- 帮助学生比较不同院系的课程内容；
- 记录“看过以后才出现”的兴趣变化；
- 判断选修课与必修课是否重复；
- 解释学习价值、通勤、负荷与审批风险之间的取舍。

CourseMap AI 因此应放在 SIS 之前：

```text
Official catalog / authorized data
→ Discover
→ Explore
→ Compose
→ Optimize
→ 输出候选方案与验证清单
→ 回到 SIS 完成 validation / enrollment
```

### 明确边界

首版不应：

- 自动替用户提交 enrollment；
- 保存 HKUST 用户名、密码、Cookie 或浏览器 profile；
- 把 SIS 当前页面当作稳定、公开 API；
- 绕过课程资格、审批或名额限制；
- 在公开仓库提交包含学生姓名的原始截图。

截图中包含个人姓名，**不应原样进入公开 GitHub 仓库**。若以后需要展示，应裁剪/打码并重新确认。

## 7. CourseMap AI 的明确差异化

### 7.1 核心对象不同

现有工具通常把对象定义为：

```text
Course
Section
Timetable
Semester plan
```

CourseMap AI 还需要三个一等对象：

```text
PreferenceState
CapabilityProfile
CoursePortfolio
```

### 7.2 核心函数不同

传统推荐：

```text
Score(course | user_profile)
```

CourseMap AI：

```text
MarginalValue(
  course
  | required_courses,
    selected_electives,
    preference_state,
    capability_goals,
    real_world_constraints
)
```

建议把 v0.1 的边际价值拆为可解释的多维向量，而不是一个神秘总分：

```text
interest_fit
capability_gain
novelty
portfolio_complementarity
exploration_value
schedule_fit
workload_fit
eligibility_confidence
redundancy_penalty
```

### 7.3 输出不同

不输出唯一 Top 5，而输出 Pareto 候选：

- 能力增量最大
- 兴趣匹配最高
- 创业导向最强
- 时间/通勤成本最低
- 学期负荷最均衡
- 资格与审批风险最低

系统必须说明每个方案获得了什么、牺牲了什么、哪些事实尚待确认。

## 8. 推荐架构

```text
School adapters
  ├─ public catalog adapter
  ├─ user-authorized import adapter
  └─ synthetic/demo adapter
          ↓
Canonical course schema + provenance
          ↓
Deterministic rules
  ├─ eligibility
  ├─ credits
  ├─ time conflicts
  └─ section combinations
          ↓
Semantic layer
  ├─ topic/capability extraction
  ├─ syllabus evidence
  └─ uncertainty tracking
          ↓
Preference state
  ├─ reactions
  ├─ pairwise comparisons
  └─ exploration policy
          ↓
Portfolio evaluator + Pareto optimizer
          ↓
Explainable plans + SIS verification checklist
```

### LLM 应负责

- 从 syllabus/description 提取候选能力标签；
- 把自然语言反馈转换为 `PreferenceEvent`；
- 为候选方案生成基于结构化证据的解释；
- 找出需要向 program office 或 instructor 核实的问题。

### 确定性代码应负责

- 学分、时间、周次和 section 冲突；
- 已知资格规则；
- 组合枚举与 Pareto dominance；
- 数据版本、provenance 和 uncertainty；
- 所有会影响“可不可以选”的硬判断。

## 9. v0.1：最小证明链

v0.1 不做完整 enrollment 平台，只证明以下闭环：

```text
加载一个学期的标准化课程
→ 生成主题/能力课程地图
→ 用户对代表性课程反馈
→ 形成可追溯 PreferenceState
→ 输入必修课与已选选修课
→ 计算候选课的能力增量与重复度
→ 输出 3 个有明确 trade-off 的组合
→ 生成 SIS validation checklist
```

### v0.1 必做

- 统一课程 schema 与 JSON Schema 验证
- synthetic demo dataset
- HKUST adapter 接口定义（不要求首版自动抓取登录态数据）
- Course Map
- `PreferenceEvent` / `PreferenceState`
- `CapabilityProfile`
- 可解释的 marginal-value vector
- Pareto 候选组合
- deterministic conflict tests
- 数据来源和不确定性展示

### v0.1 明确不做

- 自动登录或提交 SIS
- 实时名额抢课
- 多学校完整覆盖
- 黑箱总分推荐
- 云端保存个人课表
- 依赖在线 LLM 才能通过的测试

## 10. 推荐仓库结构

```text
coursemap-ai/
├─ README.md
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
├─ data/
│  └─ demo/
└─ tests/
   ├─ fixtures/
   ├─ constraints/
   └─ portfolio/
```

## 11. 开工前决策

1. 项目名确定为 **CourseMap AI**，目标仓库为 `Amalia6767/coursemap-ai`。
2. 代码许可证建议优先考虑 **Apache-2.0** 或 **MIT**；数据需单独声明来源与许可。
3. 不复制 THU Course Pilot 或 class-arrange 的实现；对 NUSMods 的任何代码复用保留 MIT 声明。
4. Prospectus 在获得作者许可前只作产品参考。
5. HKUST 首版采用公开目录、授权导入或脱敏 demo 数据，不依赖保存 SIS 登录态。
6. README 只描述已经实现的功能；未完成能力统一标记为 roadmap。

## 12. 主要来源

- [NUSMods repository](https://github.com/nusmodifications/nusmods)
- [NUSMods architecture](https://github.com/nusmodifications/nusmods/blob/master/ARCHITECTURE.md)
- [NUSMods MIT license](https://github.com/nusmodifications/nusmods/blob/master/LICENSE)
- [Prospectus repository and README](https://github.com/srivardhansajja/prospectus)
- [Prospectus package metadata](https://github.com/srivardhansajja/prospectus/blob/main/package.json)
- [THU Course Pilot repository and README](https://github.com/brightcolin/thu-course-pilot)
- [THU Course Pilot scheduler](https://github.com/brightcolin/thu-course-pilot/blob/main/src/scheduler.py)
- [THU Course Pilot LLM agent](https://github.com/brightcolin/thu-course-pilot/blob/main/src/llm_agent.py)
- [class-arrange repository and README](https://github.com/RaymondzyLei/class-arrange)
- [class-arrange license](https://github.com/RaymondzyLei/class-arrange/blob/main/LICENSE)
- [HKUST PG class enrollment information](https://registry.hkust.edu.hk/resource-library/class-enrollment-pg)
- [HKUST Fall 2026-27 new PG notice](https://registry.hkust.edu.hk/sites/default/files/2026-07/Class_note_new.pdf)
- [HKUST Postgraduate Program & Course Catalog](https://prog-crs.hkust.edu.hk/pgprog)
