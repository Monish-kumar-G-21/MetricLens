"""API smoke tests. Use a temporary database, never an existing project database."""
import os
import tempfile
import unittest
from pathlib import Path

_db_dir = tempfile.TemporaryDirectory()
os.environ["METRICLENS_DATABASE_PATH"] = str(Path(_db_dir.name) / "test.db")

from fastapi.testclient import TestClient
from app.main import app


class MetricLensAPITest(unittest.TestCase):
    def setUp(self):
        self.client_context = TestClient(app)
        self.client = self.client_context.__enter__()
        self.addCleanup(self.client_context.__exit__, None, None, None)

    def test_health(self):
        response = self.client.get("/api/v1/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_gqm_goal_roundtrip(self):
        payload = {
            "title": "Reduce branching complexity",
            "description": "Compare the original and refactored function.",
            "quality_attribute": "Maintainability",
            "measurement_object": "Example module",
            "viewpoint": "Developer",
            "purpose": "Evaluate",
            "question": "Did the branching estimate decrease?",
            "metric_name": "Complexity",
            "metric_unit": "count",
        }
        created = self.client.post("/api/v1/goals/", json=payload)
        self.assertEqual(created.status_code, 201, created.text)
        goal = created.json()
        fetched = self.client.get(f"/api/v1/goals/{goal['id']}")
        self.assertEqual(fetched.json()["title"], payload["title"])
        updated = self.client.put(f"/api/v1/goals/{goal['id']}", json={**payload, "title": "Compare complexity"})
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["title"], "Compare complexity")
        self.assertTrue(any(item["id"] == goal["id"] for item in self.client.get("/api/v1/goals/").json()))

    def test_repository_and_validation(self):
        payload = {"name": "Example", "url": "https://example.com", "description": "Demo metadata"}
        record = self.client.post("/api/v1/repositories", json=payload)
        self.assertEqual(record.status_code, 200)
        self.assertEqual(record.json()["name"], "Example")
        valid = self.client.post("/api/v1/validation/check", json={"metric_name": "LOC", "metric_value": 10})
        self.assertTrue(valid.json()["valid"])
        invalid = self.client.post("/api/v1/validation/check", json={"metric_name": "LOC", "metric_value": -5})
        self.assertFalse(invalid.json()["valid"])

    def test_source_analysis(self):
        src = "def f(x):\n    if x > 0:\n        return x\n    return 0"
        result = self.client.post("/api/v1/analyses", json={"source_code": src, "language": "python"})
        self.assertEqual(result.status_code, 200, result.text)
        record = result.json()
        self.assertEqual(record["loc"], 4)
        self.assertEqual(record["functions"], 1)
        self.assertEqual(record["cyclomatic_complexity"], 2)
        self.assertEqual(record["maintainability_score"], 94)
        stats = self.client.get(f"/api/v1/analyses/{record['id']}/statistics")
        self.assertEqual(stats.json()["maintainability_score"], 94)

    def test_study_comparison_and_statistics(self):
        result = self.client.post("/api/v1/studies", json={
            "name": "Refactoring comparison", "metric": "Complexity", "before": 10, "after": 7,
            "direction": "lower",
        })
        self.assertEqual(result.status_code, 200, result.text)
        record = result.json()
        self.assertEqual(record["change_percent"], -30)
        self.assertTrue(record["improved"])
        self.assertGreaterEqual(self.client.get("/api/v1/results/statistics").json()["total_studies"], 1)
        self.assertEqual(self.client.delete(f"/api/v1/studies/{record['id']}").status_code, 200)

    def test_zero_baseline(self):
        result = self.client.post("/api/v1/studies", json={
            "name": "Zero baseline", "metric": "Defects", "before": 0, "after": 1, "direction": "lower",
        })
        self.assertEqual(result.status_code, 200)
        self.assertIsNone(result.json()["change_percent"])
        self.assertFalse(result.json()["improved"])

    def test_reports(self):
        created = self.client.post("/api/v1/reports", json={
            "title": "Demo results", "summary": "Example comparison",
            "findings": ["Estimated complexity decreased"], "recommendations": ["Review test coverage"],
        })
        self.assertEqual(created.status_code, 200)
        report_id = created.json()["id"]
        self.assertEqual(self.client.get(f"/api/v1/reports/{report_id}").json()["title"], "Demo results")
        self.assertEqual(self.client.delete(f"/api/v1/reports/{report_id}").status_code, 200)
        self.assertEqual(self.client.get(f"/api/v1/reports/{report_id}").status_code, 404)


if __name__ == "__main__":
    unittest.main()
