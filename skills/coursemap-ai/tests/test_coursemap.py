from __future__ import annotations

import csv
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SKILL_DIR = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = SKILL_DIR / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

from coursemap_core import load_json, meetings_conflict, plan  # noqa: E402
from normalize_courses import load_csv  # noqa: E402


class ConflictTests(unittest.TestCase):
    def test_touching_intervals_do_not_conflict(self) -> None:
        left = {"day": "Mon", "start": "10:00", "end": "11:00"}
        right = {"day": "Monday", "start": "11:00", "end": "12:00"}
        self.assertFalse(meetings_conflict(left, right))

    def test_overlapping_weeks_conflict(self) -> None:
        left = {"day": "Tue", "start": "10:00", "end": "12:00", "weeks": [1, 2]}
        right = {"day": "Tue", "start": "11:00", "end": "13:00", "weeks": [2, 3]}
        self.assertTrue(meetings_conflict(left, right))


class PlannerTests(unittest.TestCase):
    def setUp(self) -> None:
        self.catalog = load_json(SKILL_DIR / "assets" / "demo-courses.json")
        self.profile = load_json(SKILL_DIR / "assets" / "demo-profile.json")
        self.result = plan(self.catalog, self.profile)

    def test_demo_produces_pareto_portfolios(self) -> None:
        self.assertGreaterEqual(len(self.result["pareto_portfolios"]), 2)
        self.assertEqual(self.result["current_capabilities"]["research"], 2)

    def test_hard_constraints_are_explained(self) -> None:
        rejected = {item["course_id"]: " ".join(item["reasons"]) for item in self.result["rejected_courses"]}
        self.assertIn("DATA 250", rejected)
        self.assertIn("conflicts", rejected["DATA 250"])
        self.assertIn("ADV 300", rejected)
        self.assertIn("ineligible", rejected["ADV 300"])

    def test_conflicting_candidates_never_share_a_portfolio(self) -> None:
        for portfolio in self.result["pareto_portfolios"]:
            ids = set(portfolio["course_ids"])
            self.assertFalse({"AI 210", "POL 240"} <= ids)

    def test_demo_profile_has_no_identity_or_authentication_fields(self) -> None:
        serialized = json.dumps(self.profile).lower()
        for forbidden in ("student_id", "student_number", "email", "password", "cookie", "token"):
            self.assertNotIn(forbidden, serialized)


class NormalizerTests(unittest.TestCase):
    def test_csv_combines_repeated_meeting_rows(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "courses.csv"
            fields = ["id", "title", "tags", "capabilities", "meeting_day", "meeting_start", "meeting_end"]
            with path.open("w", encoding="utf-8", newline="") as handle:
                writer = csv.DictWriter(handle, fieldnames=fields)
                writer.writeheader()
                writer.writerow({"id": "DEMO 1", "title": "Demo", "tags": "ai;design", "capabilities": "coding:2", "meeting_day": "Mon", "meeting_start": "09:00", "meeting_end": "10:00"})
                writer.writerow({"id": "DEMO 1", "title": "Demo", "tags": "ai;design", "capabilities": "coding:2", "meeting_day": "Wed", "meeting_start": "09:00", "meeting_end": "10:00"})
            catalog = load_csv(path, "Demo U", "Demo Term")
            self.assertEqual(len(catalog["courses"]), 1)
            self.assertEqual(len(catalog["courses"][0]["meetings"]), 2)

    def test_demo_cli_runs_without_dependencies(self) -> None:
        completed = subprocess.run(
            [sys.executable, str(SCRIPTS_DIR / "plan_courses.py"), "--demo", "--format", "markdown"],
            check=False,
            capture_output=True,
            text=True,
        )
        self.assertEqual(completed.returncode, 0, completed.stderr)
        self.assertIn("# CourseMap AI plan", completed.stdout)

    def test_preference_cli_appends_an_event(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            profile_path = Path(temp_dir) / "profile.json"
            profile_path.write_text('{"preference_events": []}\n', encoding="utf-8")
            completed = subprocess.run(
                [
                    sys.executable,
                    str(SCRIPTS_DIR / "record_preference.py"),
                    str(profile_path),
                    "--course-id", "DEMO 1",
                    "--reaction", "like",
                    "--reason", "project work",
                    "--recorded-at", "2026-01-01T00:00:00Z",
                ],
                check=False,
                capture_output=True,
                text=True,
            )
            self.assertEqual(completed.returncode, 0, completed.stderr)
            updated = json.loads(profile_path.read_text(encoding="utf-8"))
            self.assertEqual(updated["preference_events"][0]["reaction"], "like")


if __name__ == "__main__":
    unittest.main()
