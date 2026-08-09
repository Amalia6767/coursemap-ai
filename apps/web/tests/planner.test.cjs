"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const planner = require("../planner.js");

const demoCode = fs.readFileSync(path.join(__dirname, "..", "demo-data.js"), "utf8");
const sandbox = {};
sandbox.globalThis = sandbox;
vm.runInNewContext(demoCode, sandbox);
const demo = JSON.parse(JSON.stringify(sandbox.COURSEMAP_DEMO));

assert.equal(
  planner.meetingsConflict(
    { day: "Mon", start: "10:00", end: "11:00" },
    { day: "Monday", start: "11:00", end: "12:00" }
  ),
  false,
  "meetings that only touch must not conflict"
);

assert.equal(
  planner.meetingsConflict(
    { day: "Tue", start: "10:00", end: "12:00", weeks: [1, 2] },
    { day: "Tue", start: "11:00", end: "13:00", weeks: [2, 3] }
  ),
  true,
  "overlapping meetings in a shared week must conflict"
);

const result = planner.plan(demo.catalog, demo.profile);
assert.ok(result.pareto_portfolios.length >= 2, "demo should produce multiple Pareto portfolios");
assert.equal(result.current_capabilities.research, 2, "baseline capability coverage should be preserved");

const rejected = Object.fromEntries(result.rejected_courses.map(item => [item.course_id, item.reasons.map(reason => reason.code)]));
assert.ok(rejected["DATA 250"].includes("time-conflict"), "baseline timetable conflict should be explained");
assert.ok(rejected["ADV 300"].includes("ineligible"), "explicit ineligibility should be explained");

result.pareto_portfolios.forEach(portfolio => {
  const ids = new Set(portfolio.course_ids);
  assert.equal(ids.has("AI 210") && ids.has("POL 240"), false, "internally conflicting courses must not share a portfolio");
});

const markdown = planner.renderMarkdown(result);
assert.match(markdown, /^# CourseMap AI plan/m);
assert.match(markdown, /Official-system verification/);

assert.throws(() => planner.normalizeCatalog({ courses: [{ id: "", title: "Missing ID" }] }), /id and title/);

const csv = [
  "id,title,tags,capabilities,meeting_day,meeting_start,meeting_end",
  'DEMO 1,"Design, Evidence",design;research,prototyping:2,Mon,09:00,10:00',
  'DEMO 1,"Design, Evidence",design;research,prototyping:2,Wed,09:00,10:00'
].join("\n");
const csvCatalog = planner.normalizeCatalog(planner.parseCsv(csv));
assert.equal(csvCatalog.courses.length, 1, "repeated CSV rows should combine into one course");
assert.equal(csvCatalog.courses[0].meetings.length, 2, "repeated CSV rows should preserve meetings");
assert.equal(csvCatalog.courses[0].title, "Design, Evidence", "quoted CSV fields should parse correctly");
console.log("web planner tests: OK");
