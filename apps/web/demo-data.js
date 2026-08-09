(function (global) {
  "use strict";

  global.COURSEMAP_DEMO = {
    catalog: {
      schema_version: "1.0",
      institution: "Fictional Open University",
      term: "demo-term",
      courses: [
        {
          id: "CORE 100",
          title: "Evidence and Inquiry",
          description: "A fictional required course used only as a planning baseline.",
          credits: 3,
          department: "Core Studies",
          level: "postgraduate",
          tags: ["research", "communication"],
          capabilities: { research: 2, communication: 1 },
          workload: { weekly_hours: 8, reading: 2, team_project: 1, presentation: 1 },
          eligibility: { status: "eligible", notes: "Synthetic demo fact." },
          meetings: [{ day: "Mon", start: "10:00", end: "12:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "AI 210",
          title: "Applied AI Prototyping",
          description: "Build and evaluate small AI-enabled prototypes in a fictional studio course.",
          credits: 3,
          department: "Computing",
          level: "postgraduate",
          tags: ["ai", "design"],
          capabilities: { prototyping: 3, "data-literacy": 2, evaluation: 1 },
          workload: { weekly_hours: 10, coding: 3, team_project: 2, presentation: 1 },
          eligibility: { status: "eligible", notes: "Synthetic demo fact." },
          meetings: [{ day: "Tue", start: "14:00", end: "16:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "DES 220",
          title: "Service Design Studio",
          description: "Research user needs and prototype service experiences in teams.",
          credits: 3,
          department: "Design",
          level: "postgraduate",
          tags: ["design", "product"],
          capabilities: { prototyping: 2, research: 2, communication: 2 },
          workload: { weekly_hours: 8, reading: 1, team_project: 3, presentation: 2 },
          eligibility: { status: "eligible", notes: "Synthetic demo fact." },
          meetings: [{ day: "Wed", start: "09:00", end: "12:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "ENT 230",
          title: "Market Discovery Lab",
          description: "Test venture assumptions through interviews, experiments, and market evidence.",
          credits: 3,
          department: "Enterprise",
          level: "postgraduate",
          tags: ["entrepreneurship", "product"],
          capabilities: { "market-research": 3, "decision-analysis": 2, communication: 2 },
          workload: { weekly_hours: 8, reading: 1, team_project: 2, presentation: 2 },
          eligibility: { status: "eligible", notes: "Synthetic demo fact." },
          meetings: [{ day: "Thu", start: "13:00", end: "15:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "POL 240",
          title: "Technology Policy Decisions",
          description: "Compare policy options under uncertainty using fictional cases.",
          credits: 3,
          department: "Public Policy",
          level: "postgraduate",
          tags: ["policy", "ai"],
          capabilities: { "decision-analysis": 3, communication: 2, research: 2 },
          workload: { weekly_hours: 7, reading: 3, team_project: 1, presentation: 2, exam: 1 },
          eligibility: { status: "unknown", notes: "The demo intentionally leaves eligibility unresolved." },
          meetings: [{ day: "Tue", start: "15:00", end: "17:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "DATA 250",
          title: "Decision Analytics",
          description: "Use data models to support operational decisions.",
          credits: 3,
          department: "Analytics",
          level: "postgraduate",
          tags: ["data", "decision"],
          capabilities: { "data-literacy": 3, "decision-analysis": 2 },
          workload: { weekly_hours: 9, reading: 1, coding: 2, exam: 2 },
          eligibility: { status: "eligible", notes: "Synthetic demo fact." },
          meetings: [{ day: "Mon", start: "11:00", end: "13:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "LAB 260",
          title: "Sustainable Systems Challenge",
          description: "Frame and prototype responses to a fictional sustainability challenge.",
          credits: 3,
          department: "Interdisciplinary Lab",
          level: "postgraduate",
          tags: ["sustainability", "design"],
          capabilities: { prototyping: 2, "systems-thinking": 3, communication: 2 },
          workload: { weekly_hours: 8, reading: 1, team_project: 3, presentation: 2 },
          eligibility: { status: "approval-required", notes: "Synthetic instructor approval is required." },
          meetings: [{ day: "Fri", start: "09:00", end: "12:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        },
        {
          id: "ADV 300",
          title: "Advanced Autonomous Systems",
          description: "A fictional advanced course included to exercise eligibility filtering.",
          credits: 3,
          department: "Engineering",
          level: "postgraduate",
          tags: ["ai", "robotics"],
          capabilities: { prototyping: 3, "data-literacy": 3 },
          workload: { weekly_hours: 12, reading: 2, coding: 3, team_project: 2, exam: 2 },
          eligibility: { status: "ineligible", notes: "Synthetic prerequisite is not met." },
          meetings: [{ day: "Thu", start: "16:00", end: "18:00" }],
          source: { type: "synthetic", reference: "bundled-web-demo" }
        }
      ]
    },
    profile: {
      required_courses: ["CORE 100"],
      selected_courses: [],
      interest_weights: { ai: 3, design: 3, entrepreneurship: 2, sustainability: 1 },
      capability_goals: {
        prototyping: 3,
        "market-research": 2,
        "decision-analysis": 2,
        "data-literacy": 2,
        communication: 2
      },
      constraints: { max_credits: 6, max_courses: 2, max_weekly_hours: 18 },
      preference_events: [{ course_id: "DES 220", reaction: "like", reason: "Synthetic learner preference." }]
    }
  };
})(globalThis);
