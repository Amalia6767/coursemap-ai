(function () {
  "use strict";

  const planner = globalThis.CourseMapPlanner;
  const demo = globalThis.COURSEMAP_DEMO;

  const translations = {
    zh: {
      localOnly: "仅在本机处理", stepStart: "开始", stepCourses: "课程", stepPreferences: "偏好", stepResults: "方案",
      eyebrow: "无需 AI · 无需账号 · 无需安装", heroTitle: "把课程列表，变成几组看得懂的选择",
      heroCopy: "先看课程空间，再结合已有课程、兴趣、时间和负荷比较组合。CourseMap AI 不替你做决定，而是把取舍说明白。",
      privacyTitle: "数据不会离开这个页面", privacyCopy: "没有登录、分析追踪或网络请求。关闭页面后，本次课程与偏好自动清除。",
      recommended: "推荐第一次使用", demoTitle: "运行虚构演示", demoCopy: "使用 8 门虚构课程，立即体验冲突排除、能力增量和 Pareto 组合。", startDemo: "开始演示",
      ownData: "使用自己的公开数据", uploadTitle: "导入课程文件", uploadCopy: "支持 CourseMap JSON 或 CSV。请先移除姓名、学号及其他个人信息。", chooseFile: "选择 JSON / CSV",
      formatHelp: "我的文件应该是什么格式？", formatCopy: "JSON 至少包含 courses 数组；CSV 至少包含 id 和 title 两列。其他可选列包括 credits、tags、capabilities、weekly_hours、meeting_day、meeting_start、meeting_end 和 eligibility_status。",
      courseEyebrow: "第 2 步 · 了解课程空间", courseTitle: "哪些是已有课程，哪些值得比较？", courseCopy: "把必修课和已经确定的课程标为“已有”，其余保持“候选”。不想考虑的课程可以排除。", topicMap: "课程主题地图",
      back: "返回", continuePreferences: "继续设置偏好", preferenceEyebrow: "第 3 步 · 设置偏好与限制", preferenceTitle: "你希望这个学期获得什么？", preferenceCopy: "这些不是永久画像，只用于本次比较。0 表示不重要，3 表示非常重要。",
      interestHeading: "兴趣方向", interestCopy: "根据课程标签自动整理，你可以自由调整。", capabilityHeading: "能力目标", capabilityCopy: "系统会计算候选课程为已有组合增加了多少。",
      constraintHeading: "现实限制", maxCourses: "最多新增课程", maxCredits: "最多新增学分", maxHours: "每周最多投入小时", constraintHint: "未知资格与需要审批的课程不会被自动删掉，而会在结果中明确标记。", generate: "生成课程组合",
      resultEyebrow: "第 4 步 · 比较方案", resultTitle: "没有唯一答案，只有不同取舍", resultCopy: "下面都是非支配方案：没有另一个方案能在所有维度上都更好。", exportMd: "导出 Markdown", exportJson: "导出 JSON",
      excludedHeading: "被硬约束排除的课程", verifyHeading: "仍需在官方系统核实", adjust: "调整偏好", clear: "清除本次数据", footerBoundary: "规划工具，不是官方选课系统",
      roleCandidate: "候选", roleBaseline: "已有 / 必修", roleExclude: "不考虑", credits: "学分", weeklyHours: "小时/周", noMeeting: "时间未知", unknownDepartment: "院系未知",
      selectionSummary: ({ baseline, candidate, excluded }) => `${baseline} 门已有 · ${candidate} 门候选 · ${excluded} 门排除`,
      catalogBadge: ({ count, institution }) => `${institution} · ${count} 门`, interestFit: "兴趣匹配", capabilityGain: "能力增量", novelty: "新颖度", redundancy: "重复度", eligibility: "资格可信度", workload: "每周负荷",
      option: index => `方案 ${index}`, courseCount: count => `${count} 门课程`, baselineHeading: "当前课程组合", baselineNone: "尚未标记已有或必修课程；能力增量将从空白基线计算。",
      baselineCopy: ({ courses, capabilities }) => `已有课程：${courses || "无"}。当前能力覆盖：${capabilities || "尚无"}。`,
      noPortfolio: "在当前限制下没有可行组合。请返回调整学分、课程数量或每周负荷。", noRejected: "没有课程因硬约束被排除。", showing: ({ shown, total }) => `显示 ${shown} / ${total} 个非支配方案`,
      approvalRequired: "需要审批", eligibilityUnknown: "资格未知", eligible: "资格已标为可选", ineligible: "明确不可选",
      reasonIneligible: "课程被明确标为不可选", reasonCredit: r => `学分 ${r.actual} 超过上限 ${r.limit}`, reasonWorkload: r => `每周 ${r.actual} 小时超过上限 ${r.limit}`, reasonTime: r => `${r.day} ${r.start}-${r.end} 与 ${r.with} 冲突`,
      verifySchedule: "核实最新上课时间、section 与冲突。", verifyEligibility: "核实先修条件、专业资格和审批要求。", verifyEnrollment: "核实学分、余位、截止日期和最终选课状态。",
      demoLoaded: "虚构演示已加载", fileLoaded: "课程文件已在本机加载", exportDone: "文件已导出", cleared: "本次数据已清除", errorPrefix: "无法读取：", fileTooLarge: "文件不能超过 5 MB。",
      candidateRequired: "至少保留一门候选课程。", closeClears: "关闭页面后数据自动清除"
    },
    en: {
      localOnly: "Processed on this device", stepStart: "Start", stepCourses: "Courses", stepPreferences: "Preferences", stepResults: "Plans",
      eyebrow: "No AI · No account · No installation", heroTitle: "Turn a course list into choices you can understand",
      heroCopy: "See the course space first, then compare portfolios using your baseline, interests, schedule, and workload. CourseMap AI explains trade-offs instead of deciding for you.",
      privacyTitle: "Your data does not leave this page", privacyCopy: "No login, analytics, or network requests. Closing the page clears this planning session.",
      recommended: "Recommended first step", demoTitle: "Run the fictional demo", demoCopy: "Use eight fictional courses to see conflict filtering, capability gain, and Pareto portfolios immediately.", startDemo: "Start demo",
      ownData: "Use your own public data", uploadTitle: "Import a course file", uploadCopy: "Supports CourseMap JSON or CSV. Remove names, student IDs, and other personal information first.", chooseFile: "Choose JSON / CSV",
      formatHelp: "What format should my file use?", formatCopy: "JSON needs at least a courses array. CSV needs id and title columns. Optional columns include credits, tags, capabilities, weekly_hours, meeting_day, meeting_start, meeting_end, and eligibility_status.",
      courseEyebrow: "Step 2 · See the course space", courseTitle: "Which courses are your baseline, and which should be compared?", courseCopy: "Mark required and confirmed courses as Baseline. Keep possible electives as Candidates, or exclude anything you do not want to consider.", topicMap: "Topic map",
      back: "Back", continuePreferences: "Continue to preferences", preferenceEyebrow: "Step 3 · Preferences and constraints", preferenceTitle: "What should this term add?", preferenceCopy: "This is not a permanent profile. Values apply only to this comparison: 0 is unimportant and 3 is very important.",
      interestHeading: "Interest areas", interestCopy: "Generated from course tags and fully adjustable.", capabilityHeading: "Capability goals", capabilityCopy: "The planner measures what candidates add beyond your baseline.",
      constraintHeading: "Real-world constraints", maxCourses: "Maximum new courses", maxCredits: "Maximum new credits", maxHours: "Maximum weekly hours", constraintHint: "Unknown and approval-required eligibility stays visible as a flag instead of being silently removed.", generate: "Generate portfolios",
      resultEyebrow: "Step 4 · Compare plans", resultTitle: "No single winner—only different trade-offs", resultCopy: "Every option below is non-dominated: no other feasible plan is better on every optimized dimension.", exportMd: "Export Markdown", exportJson: "Export JSON",
      excludedHeading: "Courses removed by hard constraints", verifyHeading: "Still verify officially", adjust: "Adjust preferences", clear: "Clear this session", footerBoundary: "Planning support, not an official registration system",
      roleCandidate: "Candidate", roleBaseline: "Baseline / required", roleExclude: "Exclude", credits: "credits", weeklyHours: "hours/week", noMeeting: "time unknown", unknownDepartment: "department unknown",
      selectionSummary: ({ baseline, candidate, excluded }) => `${baseline} baseline · ${candidate} candidates · ${excluded} excluded`,
      catalogBadge: ({ count, institution }) => `${institution} · ${count} courses`, interestFit: "Interest fit", capabilityGain: "Capability gain", novelty: "Novelty", redundancy: "Redundancy", eligibility: "Eligibility confidence", workload: "Weekly workload",
      option: index => `Option ${index}`, courseCount: count => `${count} courses`, baselineHeading: "Current portfolio", baselineNone: "No baseline course is marked; capability gain starts from an empty baseline.",
      baselineCopy: ({ courses, capabilities }) => `Baseline: ${courses || "none"}. Current capability coverage: ${capabilities || "none"}.`,
      noPortfolio: "No feasible portfolio fits these constraints. Go back and adjust credits, course count, or weekly workload.", noRejected: "No course was removed by a hard constraint.", showing: ({ shown, total }) => `Showing ${shown} of ${total} non-dominated portfolios`,
      approvalRequired: "approval required", eligibilityUnknown: "eligibility unknown", eligible: "marked eligible", ineligible: "marked ineligible",
      reasonIneligible: "Explicitly marked ineligible", reasonCredit: r => `Credits ${r.actual} exceed limit ${r.limit}`, reasonWorkload: r => `${r.actual} weekly hours exceed limit ${r.limit}`, reasonTime: r => `${r.day} ${r.start}-${r.end} conflicts with ${r.with}`,
      verifySchedule: "Verify current meeting times, sections, and conflicts.", verifyEligibility: "Verify prerequisites, program eligibility, and approvals.", verifyEnrollment: "Verify credits, seats, deadlines, and final enrollment status.",
      demoLoaded: "Fictional demo loaded", fileLoaded: "Course file loaded on this device", exportDone: "File exported", cleared: "Planning session cleared", errorPrefix: "Could not load: ", fileTooLarge: "The file must be 5 MB or smaller.",
      candidateRequired: "Keep at least one candidate course.", closeClears: "Closing the page clears the data"
    }
  };

  const state = {
    lang: "zh",
    catalog: null,
    seedProfile: null,
    roles: {},
    result: null,
    currentStep: "welcome"
  };

  const panels = [...document.querySelectorAll("[data-panel]")];
  const steps = [...document.querySelectorAll("[data-step-target]")];
  const byId = id => document.getElementById(id);
  const clone = value => JSON.parse(JSON.stringify(value));
  const t = (key, data) => {
    const value = translations[state.lang][key];
    return typeof value === "function" ? value(data || {}) : (value || key);
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach(node => {
      node.textContent = t(node.dataset.i18n);
    });
    byId("languageToggle").textContent = state.lang === "zh" ? "EN" : "中文";
    if (state.catalog) {
      renderCourses();
      if (state.result) renderResults();
    }
  }

  function showToast(message, isError = false) {
    const toast = byId("toast");
    toast.textContent = message;
    toast.style.background = isError ? "#8f3427" : "#17211d";
    toast.classList.add("is-visible");
    window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  function goTo(stepName) {
    state.currentStep = stepName;
    panels.forEach(panel => {
      const active = panel.dataset.panel === stepName;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    const targetIndex = steps.findIndex(step => step.dataset.stepTarget === stepName);
    steps.forEach((step, index) => {
      step.classList.toggle("is-active", index === targetIndex);
      step.disabled = !state.catalog || index > Math.max(1, targetIndex);
      if (index === targetIndex) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    const heading = document.querySelector(`[data-panel="${stepName}"] h1`);
    if (heading) heading.setAttribute("tabindex", "-1"), heading.focus({ preventScroll: true });
  }

  function loadCatalog(rawCatalog, seedProfile = null, source = "file") {
    state.catalog = planner.normalizeCatalog(rawCatalog);
    state.seedProfile = seedProfile ? clone(seedProfile) : {
      required_courses: [], selected_courses: [], interest_weights: {}, capability_goals: {},
      constraints: { max_courses: 2, max_credits: 6, max_weekly_hours: 18 }, preference_events: []
    };
    const baseline = new Set([...(state.seedProfile.required_courses || []), ...(state.seedProfile.selected_courses || [])]);
    state.roles = Object.fromEntries(state.catalog.courses.map(course => [course.id, baseline.has(course.id) ? "baseline" : "candidate"]));
    state.result = null;
    renderCourses();
    renderPreferences();
    goTo("courses");
    showToast(source === "demo" ? t("demoLoaded") : t("fileLoaded"));
  }

  function meetingLabel(course) {
    if (!course.meetings.length) return t("noMeeting");
    return course.meetings.map(meeting => `${meeting.day} ${meeting.start}–${meeting.end}`).join(" · ");
  }

  function renderCourses() {
    if (!state.catalog) return;
    byId("catalogBadge").textContent = t("catalogBadge", { count: state.catalog.courses.length, institution: state.catalog.institution });
    const topicChips = byId("topicChips");
    topicChips.replaceChildren();
    const tags = [...new Set(state.catalog.courses.flatMap(course => course.tags))].sort();
    (tags.length ? tags : ["untagged"]).forEach(tag => topicChips.append(element("span", "chip", tag)));

    const list = byId("courseList");
    list.replaceChildren();
    state.catalog.courses.forEach(course => {
      const row = element("article", "course-row");
      const details = element("div", "course-details");
      const heading = element("h2");
      heading.append(element("span", "course-code", course.id), document.createTextNode(` ${course.title}`));
      const meta = element("div", "course-meta");
      [
        course.department || t("unknownDepartment"),
        `${course.credits} ${t("credits")}`,
        `${course.workload.weekly_hours} ${t("weeklyHours")}`,
        meetingLabel(course),
        statusText(course.eligibility.status)
      ].forEach(item => meta.append(element("span", "", item)));
      details.append(heading, meta);
      if (course.description) details.append(element("p", "course-description", course.description));

      const select = element("select", "role-select");
      select.setAttribute("aria-label", `${course.id} role`);
      [["candidate", t("roleCandidate")], ["baseline", t("roleBaseline")], ["exclude", t("roleExclude")]].forEach(([value, label]) => {
        const option = element("option", "", label);
        option.value = value;
        option.selected = state.roles[course.id] === value;
        select.append(option);
      });
      select.addEventListener("change", () => {
        state.roles[course.id] = select.value;
        updateSelectionSummary();
      });
      row.append(details, select);
      list.append(row);
    });
    updateSelectionSummary();
  }

  function updateSelectionSummary() {
    const counts = { baseline: 0, candidate: 0, excluded: 0 };
    Object.values(state.roles).forEach(role => {
      if (role === "exclude") counts.excluded += 1;
      else counts[role] += 1;
    });
    byId("selectionSummary").textContent = t("selectionSummary", counts);
  }

  function slider(name, value, group) {
    const row = element("div", "slider-row");
    const id = `${group}-${name.replace(/[^a-z0-9]+/gi, "-")}`;
    const label = element("label", "", name);
    label.htmlFor = id;
    const input = element("input");
    input.type = "range";
    input.id = id;
    input.min = "0";
    input.max = "3";
    input.step = "1";
    input.value = String(value);
    input.dataset.key = name;
    const output = element("output", "", String(value));
    output.htmlFor = id;
    input.addEventListener("input", () => { output.value = input.value; output.textContent = input.value; });
    row.append(label, input, output);
    return row;
  }

  function renderPreferences() {
    if (!state.catalog) return;
    const interests = [...new Set(state.catalog.courses.flatMap(course => course.tags))].sort();
    const capabilities = [...new Set(state.catalog.courses.flatMap(course => Object.keys(course.capabilities)))].sort();
    const interestRoot = byId("interestControls");
    const capabilityRoot = byId("capabilityControls");
    interestRoot.replaceChildren(...interests.map(name => slider(name, state.seedProfile.interest_weights?.[name] ?? 1, "interest")));
    capabilityRoot.replaceChildren(...capabilities.map(name => slider(name, state.seedProfile.capability_goals?.[name] ?? 1, "capability")));
    byId("maxCourses").value = state.seedProfile.constraints?.max_courses ?? 2;
    byId("maxCredits").value = state.seedProfile.constraints?.max_credits ?? 6;
    byId("maxHours").value = state.seedProfile.constraints?.max_weekly_hours ?? 18;
  }

  function readSliders(rootId) {
    return Object.fromEntries([...byId(rootId).querySelectorAll("input[type=range]")].map(input => [input.dataset.key, Number(input.value)]));
  }

  function buildProfile() {
    const baseline = Object.entries(state.roles).filter(([, role]) => role === "baseline").map(([id]) => id);
    return {
      required_courses: baseline,
      selected_courses: [],
      interest_weights: readSliders("interestControls"),
      capability_goals: readSliders("capabilityControls"),
      constraints: {
        max_courses: Number(byId("maxCourses").value),
        max_credits: Number(byId("maxCredits").value),
        max_weekly_hours: Number(byId("maxHours").value)
      },
      preference_events: state.seedProfile.preference_events || []
    };
  }

  function reasonText(reason) {
    if (reason.code === "ineligible") return t("reasonIneligible");
    if (reason.code === "credit-limit") return t("reasonCredit", reason);
    if (reason.code === "workload-limit") return t("reasonWorkload", reason);
    if (reason.code === "time-conflict") return t("reasonTime", reason);
    return reason.code;
  }

  function statusText(status) {
    return ({ "approval-required": t("approvalRequired"), unknown: t("eligibilityUnknown"), eligible: t("eligible"), ineligible: t("ineligible") })[status] || status;
  }

  function metric(label, value, percentage = true) {
    const box = element("div", "metric");
    box.append(element("b", "", percentage ? `${Math.round(value * 100)}%` : String(value)), element("span", "", label));
    return box;
  }

  function renderResults() {
    const result = state.result;
    if (!result) return;
    const baseline = byId("baselineSummary");
    baseline.replaceChildren();
    baseline.append(element("h2", "", t("baselineHeading")));
    if (!result.baseline_courses.length) {
      baseline.append(element("p", "", t("baselineNone")));
    } else {
      const capabilityText = Object.entries(result.current_capabilities).map(([name, level]) => `${name} ${level}/3`).join(" · ");
      baseline.append(element("p", "", t("baselineCopy", { courses: result.baseline_courses.join(", "), capabilities: capabilityText })));
    }

    const list = byId("portfolioList");
    list.replaceChildren();
    const shown = result.pareto_portfolios.slice(0, 6);
    if (!shown.length) list.append(element("div", "result-card empty-copy", t("noPortfolio")));
    shown.forEach((portfolio, index) => {
      const card = element("article", "portfolio-card");
      card.append(element("span", "option-label", t("option", index + 1)));
      card.append(element("h2", "", portfolio.course_ids.join(" + ")));
      card.append(element("p", "portfolio-titles", portfolio.titles.join(" · ")));
      const grid = element("div", "metric-grid");
      grid.append(
        metric(t("interestFit"), portfolio.metrics.interest_fit),
        metric(t("capabilityGain"), portfolio.metrics.capability_gain),
        metric(t("novelty"), portfolio.metrics.novelty),
        metric(t("redundancy"), portfolio.metrics.redundancy_penalty),
        metric(t("eligibility"), portfolio.metrics.eligibility_confidence),
        metric(t("workload"), `${portfolio.metrics.weekly_hours} h`, false)
      );
      card.append(grid);
      if (portfolio.flags.length) card.append(element("div", "flag-list", portfolio.flags.map(flag => `${flag.course_id}: ${statusText(flag.status)}`).join(" · ")));
      list.append(card);
    });
    if (result.pareto_portfolios.length > 6) list.append(element("p", "empty-copy", t("showing", { shown: 6, total: result.pareto_portfolios.length })));

    const rejectedRoot = byId("rejectedList");
    rejectedRoot.replaceChildren();
    if (!result.rejected_courses.length) rejectedRoot.append(element("p", "empty-copy", t("noRejected")));
    result.rejected_courses.forEach(item => {
      const row = element("div", "rejected-item");
      row.append(element("b", "", `${item.course_id} · ${item.title}`), element("span", "", item.reasons.map(reasonText).join("；")));
      rejectedRoot.append(row);
    });

    const verifyRoot = byId("verificationList");
    verifyRoot.replaceChildren();
    [t("verifySchedule"), t("verifyEligibility"), t("verifyEnrollment")].forEach(copy => {
      const row = element("div", "check-item");
      row.append(element("span", "check-box"), element("span", "", copy));
      verifyRoot.append(row);
    });
  }

  function generate() {
    const candidates = Object.values(state.roles).filter(role => role === "candidate").length;
    if (!candidates) return showToast(t("candidateRequired"), true);
    try {
      const includedCourses = state.catalog.courses.filter(course => state.roles[course.id] !== "exclude");
      state.result = planner.plan({ ...state.catalog, courses: includedCourses }, buildProfile());
      renderResults();
      goTo("results");
    } catch (error) {
      showToast(`${t("errorPrefix")}${error.message}`, true);
    }
  }

  async function handleFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return showToast(t("fileTooLarge"), true);
    try {
      const text = await file.text();
      const raw = file.name.toLowerCase().endsWith(".csv") ? planner.parseCsv(text) : JSON.parse(text);
      loadCatalog(raw, null, "file");
    } catch (error) {
      showToast(`${t("errorPrefix")}${error.message}`, true);
    } finally {
      byId("catalogFile").value = "";
    }
  }

  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(t("exportDone"));
  }

  function clearSession() {
    state.catalog = null;
    state.seedProfile = null;
    state.roles = {};
    state.result = null;
    byId("courseList").replaceChildren();
    byId("portfolioList").replaceChildren();
    goTo("welcome");
    steps.forEach((step, index) => { if (index > 0) step.disabled = true; });
    showToast(t("cleared"));
  }

  byId("languageToggle").addEventListener("click", () => { state.lang = state.lang === "zh" ? "en" : "zh"; applyLanguage(); });
  byId("loadDemoButton").addEventListener("click", () => loadCatalog(clone(demo.catalog), clone(demo.profile), "demo"));
  byId("catalogFile").addEventListener("change", event => handleFile(event.target.files[0]));
  byId("toPreferences").addEventListener("click", () => {
    if (!Object.values(state.roles).includes("candidate")) return showToast(t("candidateRequired"), true);
    goTo("preferences");
  });
  byId("generateButton").addEventListener("click", generate);
  byId("exportMarkdown").addEventListener("click", () => download("coursemap-plan.md", planner.renderMarkdown(state.result), "text/markdown;charset=utf-8"));
  byId("exportJson").addEventListener("click", () => download("coursemap-plan.json", `${JSON.stringify(state.result, null, 2)}\n`, "application/json;charset=utf-8"));
  byId("clearButton").addEventListener("click", clearSession);
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => goTo(button.dataset.go)));
  steps.forEach(step => step.addEventListener("click", () => { if (!step.disabled) goTo(step.dataset.stepTarget); }));

  applyLanguage();
})();
