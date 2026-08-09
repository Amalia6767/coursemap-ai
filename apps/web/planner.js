(function (global) {
  "use strict";

  const ELIGIBILITY = { eligible: 1, "approval-required": 0.6, unknown: 0.4, ineligible: 0 };
  const REACTIONS = { love: 0.15, like: 0.08, neutral: 0, dislike: -0.15 };
  const DAYS = {
    monday: "Mon", mon: "Mon",
    tuesday: "Tue", tue: "Tue", tues: "Tue",
    wednesday: "Wed", wed: "Wed",
    thursday: "Thu", thu: "Thu", thur: "Thu", thurs: "Thu",
    friday: "Fri", fri: "Fri",
    saturday: "Sat", sat: "Sat",
    sunday: "Sun", sun: "Sun"
  };

  function number(value, fallback = 0) {
    if (value === null || value === undefined || value === "") return fallback;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) throw new Error(`Expected a number, got ${String(value)}`);
    return parsed;
  }

  function round(value, digits = 4) {
    const scale = 10 ** digits;
    return Math.round((value + Number.EPSILON) * scale) / scale;
  }

  function day(value) {
    const normalized = DAYS[String(value || "").trim().toLowerCase()];
    if (!normalized) throw new Error(`Unsupported meeting day: ${String(value)}`);
    return normalized;
  }

  function minutes(value) {
    const parts = String(value || "").split(":");
    if (parts.length !== 2) throw new Error(`Time must use HH:MM: ${String(value)}`);
    const hour = Number(parts[0]);
    const minute = Number(parts[1]);
    if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      throw new Error(`Invalid time: ${String(value)}`);
    }
    return hour * 60 + minute;
  }

  function normalizeMeeting(raw) {
    const meeting = { day: day(raw.day), start: String(raw.start || ""), end: String(raw.end || "") };
    if (minutes(meeting.start) >= minutes(meeting.end)) throw new Error("A meeting must end after it starts");
    if (Array.isArray(raw.weeks) && raw.weeks.length) {
      meeting.weeks = [...new Set(raw.weeks.map(Number))].sort((a, b) => a - b);
    }
    if (raw.label) meeting.label = String(raw.label);
    return meeting;
  }

  function normalizeCourse(raw) {
    const id = String(raw.id || "").trim();
    const title = String(raw.title || "").trim();
    if (!id || !title) throw new Error("Every course needs id and title");
    const status = String(raw.eligibility?.status || "unknown").trim().toLowerCase();
    if (!(status in ELIGIBILITY)) throw new Error(`Unsupported eligibility status for ${id}: ${status}`);
    const capabilities = {};
    Object.entries(raw.capabilities || {}).forEach(([name, level]) => {
      const value = number(level);
      if (value < 0 || value > 3) throw new Error(`Capability levels must be 0-3: ${id}/${name}`);
      capabilities[String(name).trim().toLowerCase()] = value;
    });
    const workload = raw.workload || {};
    return {
      id,
      title,
      description: String(raw.description || "").trim(),
      credits: number(raw.credits),
      department: String(raw.department || "").trim(),
      level: String(raw.level || "").trim(),
      tags: [...new Set((raw.tags || []).map(tag => String(tag).trim().toLowerCase()).filter(Boolean))].sort(),
      capabilities,
      workload: {
        weekly_hours: number(workload.weekly_hours),
        reading: number(workload.reading),
        coding: number(workload.coding),
        team_project: number(workload.team_project),
        presentation: number(workload.presentation),
        exam: number(workload.exam)
      },
      eligibility: { status, notes: String(raw.eligibility?.notes || "").trim() },
      meetings: (raw.meetings || []).map(normalizeMeeting),
      source: raw.source || { type: "user-import", reference: "local-file" }
    };
  }

  function normalizeCatalog(raw) {
    const wrapper = Array.isArray(raw) ? { courses: raw } : raw;
    if (!wrapper || !Array.isArray(wrapper.courses)) throw new Error("Catalog must contain a courses array");
    const courses = wrapper.courses.map(normalizeCourse);
    const ids = courses.map(course => course.id);
    if (new Set(ids).size !== ids.length) throw new Error("Catalog contains duplicate course IDs");
    return {
      schema_version: String(wrapper.schema_version || "1.0"),
      institution: String(wrapper.institution || "Local catalog"),
      term: String(wrapper.term || "Local term"),
      courses
    };
  }

  function parseCsv(text) {
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let index = 0; index < text.length; index += 1) {
      const char = text[index];
      if (quoted) {
        if (char === '"' && text[index + 1] === '"') { cell += '"'; index += 1; }
        else if (char === '"') quoted = false;
        else cell += char;
      } else if (char === '"') quoted = true;
      else if (char === ",") { row.push(cell); cell = ""; }
      else if (char === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (char !== "\r") cell += char;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const [headers, ...records] = rows.filter(item => item.some(value => value.trim()));
    if (!headers) throw new Error("CSV is empty");
    const keys = headers.map(value => value.trim());
    const grouped = new Map();
    records.forEach(values => {
      const item = Object.fromEntries(keys.map((key, index) => [key, (values[index] || "").trim()]));
      if (!item.id || !item.title) throw new Error("Every CSV row needs id and title");
      if (!grouped.has(item.id)) {
        const capabilities = {};
        (item.capabilities || "").split(";").filter(Boolean).forEach(pair => {
          const separator = pair.lastIndexOf(":");
          if (separator < 1) throw new Error(`Invalid capability: ${pair}`);
          capabilities[pair.slice(0, separator).trim()] = Number(pair.slice(separator + 1));
        });
        grouped.set(item.id, {
          id: item.id, title: item.title, description: item.description || "", credits: Number(item.credits || 0),
          department: item.department || "", level: item.level || "", tags: (item.tags || "").split(";").map(value => value.trim()).filter(Boolean),
          capabilities, workload: { weekly_hours: Number(item.weekly_hours || 0) },
          eligibility: { status: item.eligibility_status || "unknown", notes: item.eligibility_notes || "" }, meetings: [],
          source: { type: "user-import", reference: item.source_reference || "local-csv" }
        });
      }
      if (item.meeting_day) grouped.get(item.id).meetings.push({ day: item.meeting_day, start: item.meeting_start, end: item.meeting_end });
    });
    return { schema_version: "1.0", institution: "Local CSV", term: "Local term", courses: [...grouped.values()] };
  }

  function weeksOverlap(left, right) {
    const leftWeeks = new Set(left.weeks || []);
    const rightWeeks = new Set(right.weeks || []);
    if (!leftWeeks.size || !rightWeeks.size) return true;
    return [...leftWeeks].some(week => rightWeeks.has(week));
  }

  function meetingsConflict(left, right) {
    return day(left.day) === day(right.day)
      && weeksOverlap(left, right)
      && minutes(left.start) < minutes(right.end)
      && minutes(right.start) < minutes(left.end);
  }

  function coverage(courses) {
    const result = {};
    courses.forEach(course => {
      Object.entries(course.capabilities).forEach(([name, level]) => {
        result[name] = Math.max(result[name] || 0, Number(level));
      });
    });
    return Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
  }

  function interestFit(courses, profile) {
    const weights = Object.fromEntries(Object.entries(profile.interest_weights || {}).map(([key, value]) => [key.toLowerCase(), Math.max(0, number(value))]));
    const denominator = Object.values(weights).reduce((sum, value) => sum + value, 0);
    const tags = new Set(courses.flatMap(course => course.tags));
    let score = denominator ? [...tags].reduce((sum, tag) => sum + (weights[tag] || 0), 0) / denominator : 0;
    const ids = new Set(courses.map(course => course.id));
    const adjustments = (profile.preference_events || [])
      .filter(event => ids.has(event.course_id))
      .map(event => REACTIONS[String(event.reaction || "").toLowerCase()] || 0);
    score += adjustments.reduce((sum, value) => sum + value, 0) / Math.max(1, courses.length);
    return round(Math.max(0, Math.min(1, score)));
  }

  function metrics(courses, current, profile) {
    const candidate = coverage(courses);
    const goals = Object.fromEntries(Object.entries(profile.capability_goals || {}).map(([key, value]) => [key.toLowerCase(), Math.max(0, number(value))]));
    let gain = 0;
    let denominator = 0;
    Object.entries(goals).forEach(([name, goal]) => {
      denominator += goal * Math.max(goal, 1);
      const before = Math.min(goal, current[name] || 0);
      const after = Math.min(goal, Math.max(current[name] || 0, candidate[name] || 0));
      gain += goal * Math.max(0, after - before);
    });
    const positive = Object.entries(candidate).filter(([, level]) => level > 0);
    const novelty = positive.length ? positive.filter(([name]) => !current[name]).length / positive.length : 0;
    const units = positive.reduce((sum, [, level]) => sum + level, 0);
    const overlap = positive.reduce((sum, [name, level]) => sum + Math.min(level, current[name] || 0), 0);
    const weeklyHours = courses.reduce((sum, course) => sum + course.workload.weekly_hours, 0);
    const maxHours = number(profile.constraints?.max_weekly_hours, 0);
    return {
      interest_fit: interestFit(courses, profile),
      capability_gain: denominator ? round(gain / denominator) : 0,
      novelty: round(novelty),
      redundancy_penalty: units ? round(overlap / units) : 0,
      workload_fit: maxHours ? round(Math.max(0, 1 - weeklyHours / maxHours)) : 1,
      eligibility_confidence: round(Math.min(...courses.map(course => ELIGIBILITY[course.eligibility.status]))),
      credits: round(courses.reduce((sum, course) => sum + course.credits, 0), 2),
      weekly_hours: round(weeklyHours, 2)
    };
  }

  function combinations(items, size, start = 0, prefix = [], result = []) {
    if (prefix.length === size) {
      result.push([...prefix]);
      return result;
    }
    for (let index = start; index <= items.length - (size - prefix.length); index += 1) {
      prefix.push(items[index]);
      combinations(items, size, index + 1, prefix, result);
      prefix.pop();
    }
    return result;
  }

  function internalConflicts(courses) {
    const reasons = [];
    for (let left = 0; left < courses.length; left += 1) {
      for (let right = left + 1; right < courses.length; right += 1) {
        courses[left].meetings.forEach(first => {
          courses[right].meetings.forEach(second => {
            if (meetingsConflict(first, second)) {
              reasons.push({ code: "internal-time-conflict", left: courses[left].id, right: courses[right].id, day: first.day });
            }
          });
        });
      }
    }
    return reasons;
  }

  function dominates(left, right) {
    const keys = ["interest_fit", "capability_gain", "novelty", "workload_fit", "eligibility_confidence"];
    const leftVector = keys.map(key => left.metrics[key]).concat(-left.metrics.redundancy_penalty);
    const rightVector = keys.map(key => right.metrics[key]).concat(-right.metrics.redundancy_penalty);
    return leftVector.every((value, index) => value >= rightVector[index])
      && leftVector.some((value, index) => value > rightVector[index]);
  }

  function courseMap(courses) {
    const topics = {};
    const capabilities = {};
    courses.forEach(course => {
      course.tags.forEach(tag => { (topics[tag] ||= []).push(course.id); });
      Object.keys(course.capabilities).forEach(capability => { (capabilities[capability] ||= []).push(course.id); });
    });
    return { topics, capabilities };
  }

  function plan(rawCatalog, profile = {}) {
    const catalog = normalizeCatalog(rawCatalog);
    const byId = Object.fromEntries(catalog.courses.map(course => [course.id, course]));
    const baselineIds = [...new Set([...(profile.required_courses || []), ...(profile.selected_courses || [])])];
    const baseline = baselineIds.filter(id => byId[id]).map(id => byId[id]);
    const current = coverage(baseline);
    const constraints = profile.constraints || {};
    const maxCredits = number(constraints.max_credits, Number.MAX_SAFE_INTEGER);
    const maxHours = number(constraints.max_weekly_hours, Number.MAX_SAFE_INTEGER);
    const maxCourses = Math.max(1, Math.floor(number(constraints.max_courses, 2)));
    const occupied = baseline.flatMap(course => course.meetings.map(meeting => ({ label: course.id, meeting })));
    (constraints.blocked_times || []).forEach(raw => occupied.push({ label: raw.label || "blocked time", meeting: normalizeMeeting(raw) }));

    const feasible = [];
    const rejected = [];
    const evaluations = [];
    catalog.courses.forEach(course => {
      if (baselineIds.includes(course.id)) return;
      const reasons = [];
      if (course.eligibility.status === "ineligible") reasons.push({ code: "ineligible" });
      if (course.credits > maxCredits) reasons.push({ code: "credit-limit", actual: course.credits, limit: maxCredits });
      if (course.workload.weekly_hours > maxHours) reasons.push({ code: "workload-limit", actual: course.workload.weekly_hours, limit: maxHours });
      course.meetings.forEach(meeting => {
        occupied.forEach(item => {
          if (meetingsConflict(meeting, item.meeting)) {
            reasons.push({ code: "time-conflict", day: meeting.day, start: meeting.start, end: meeting.end, with: item.label });
          }
        });
      });
      evaluations.push({ course_id: course.id, title: course.title, metrics: metrics([course], current, profile), eligibility: course.eligibility });
      if (reasons.length) rejected.push({ course_id: course.id, title: course.title, reasons });
      else feasible.push(course);
    });

    const portfolios = [];
    for (let size = 1; size <= Math.min(maxCourses, feasible.length); size += 1) {
      combinations(feasible, size).forEach(courses => {
        if (internalConflicts(courses).length) return;
        const portfolioMetrics = metrics(courses, current, profile);
        if (portfolioMetrics.credits > maxCredits || portfolioMetrics.weekly_hours > maxHours) return;
        portfolios.push({
          course_ids: courses.map(course => course.id),
          titles: courses.map(course => course.title),
          metrics: portfolioMetrics,
          flags: courses
            .filter(course => course.eligibility.status !== "eligible")
            .map(course => ({ course_id: course.id, status: course.eligibility.status }))
        });
      });
    }

    const pareto = portfolios
      .filter(portfolio => !portfolios.some(other => other !== portfolio && dominates(other, portfolio)))
      .sort((left, right) => right.metrics.capability_gain - left.metrics.capability_gain
        || right.metrics.interest_fit - left.metrics.interest_fit
        || left.metrics.weekly_hours - right.metrics.weekly_hours
        || left.course_ids.join().localeCompare(right.course_ids.join()));

    return {
      schema_version: "1.0",
      institution: catalog.institution,
      term: catalog.term,
      course_map: courseMap(catalog.courses),
      baseline_courses: baselineIds,
      current_capabilities: current,
      candidate_evaluations: evaluations.sort((a, b) => a.course_id.localeCompare(b.course_id)),
      rejected_courses: rejected.sort((a, b) => a.course_id.localeCompare(b.course_id)),
      pareto_portfolios: pareto,
      verification_checklist: ["schedule", "eligibility", "credits-seats-enrollment"],
      privacy_note: "Processed in browser memory; this app makes no network requests."
    };
  }

  function reasonText(reason) {
    const messages = {
      ineligible: "explicitly marked ineligible",
      "credit-limit": `credits ${reason.actual} exceed limit ${reason.limit}`,
      "workload-limit": `weekly hours ${reason.actual} exceed limit ${reason.limit}`,
      "time-conflict": `${reason.day} ${reason.start}-${reason.end} conflicts with ${reason.with}`,
      "internal-time-conflict": `${reason.left} conflicts with ${reason.right} on ${reason.day}`
    };
    return messages[reason.code] || reason.code;
  }

  function renderMarkdown(result) {
    const lines = ["# CourseMap AI plan", "", `Catalog: **${result.institution} / ${result.term}**`, "", "## Current capability coverage", ""];
    const capabilities = Object.entries(result.current_capabilities);
    lines.push(...(capabilities.length ? capabilities.map(([name, level]) => `- \`${name}\`: ${level}/3`) : ["- No baseline capability data was supplied."]));
    lines.push("", "## Pareto portfolios", "");
    if (!result.pareto_portfolios.length) lines.push("No feasible portfolio was found under the supplied constraints.");
    result.pareto_portfolios.forEach((portfolio, index) => {
      const item = portfolio.metrics;
      lines.push(
        `### Option ${index + 1}: ${portfolio.course_ids.join(", ")}`, "",
        `- Courses: ${portfolio.titles.join(", ")}`,
        `- Credits / weekly hours: ${item.credits} / ${item.weekly_hours}`,
        `- Interest fit: ${item.interest_fit.toFixed(2)}`,
        `- Capability gain: ${item.capability_gain.toFixed(2)}`,
        `- Novelty: ${item.novelty.toFixed(2)}`,
        `- Redundancy penalty: ${item.redundancy_penalty.toFixed(2)}`,
        `- Eligibility confidence: ${item.eligibility_confidence.toFixed(2)}`, ""
      );
    });
    lines.push("## Excluded candidates", "");
    lines.push(...(result.rejected_courses.length
      ? result.rejected_courses.map(item => `- \`${item.course_id}\`: ${item.reasons.map(reasonText).join("; ")}`)
      : ["- None."]));
    lines.push("", "## Official-system verification", "",
      "- [ ] Verify current meeting times and section conflicts.",
      "- [ ] Verify prerequisites, eligibility, and approvals.",
      "- [ ] Verify credits, seats, deadlines, and enrollment status.", "",
      `> Privacy: ${result.privacy_note}`, "");
    return lines.join("\n");
  }

  const api = { normalizeCatalog, normalizeCourse, parseCsv, meetingsConflict, coverage, plan, renderMarkdown, reasonText };
  global.CourseMapPlanner = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
