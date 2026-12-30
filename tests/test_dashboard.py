"""Regresi data dan state Python. Interaksi DOM diuji lewat Playwright."""
import math
import unittest
from unittest.mock import patch

from streamlit.testing.v1 import AppTest

from dashboard import HISTORY, apply_action, category_codes, initial_state, reports, valid_row
from prediction import ROOT, load_bundle, predict, sample


class DashboardTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = load_bundle()

    def setUp(self):
        self.state = initial_state(self.bundle)

    def action(self, kind, value=None):
        apply_action(self.state, {"type": kind, "value": value}, self.bundle)

    def test_original_inference(self):
        model = self.bundle["model"]
        self.assertEqual(list(model.feature_names_in_), self.bundle["features"])
        self.assertEqual(len(set(self.bundle["features"])), 23)
        self.assertEqual(list(model.classes_), [0, 1])
        for preset, score, label in zip(self.state["presets"], ("0.1043", "0.4931"), (0, 1)):
            self.assertEqual(f"{preset['score']:.4f}", score)
            self.assertEqual(preset["label"], label)
            self.assertEqual(preset["label"], int(preset["score"] >= self.bundle["threshold"]))

    def test_threshold_uses_unrounded_score(self):
        # Two indistinguishable display values, on opposite sides of the boundary.
        threshold = self.bundle["threshold"]
        with patch.object(self.bundle["model"], "predict_proba") as probability:
            for raw, expected in ((math.nextafter(threshold, 0), 0), (threshold, 1),
                                  (math.nextafter(threshold, 1), 1)):
                probability.return_value.__getitem__.return_value = raw
                self.assertEqual(predict(self.bundle, sample()), (raw, expected))
                self.action("submit", sample())
                self.assertEqual(self.state["active"]["label"], expected)
                self.assertEqual(self.state["active"]["score"], raw)

    def test_presets_navigation_and_reset_do_not_repeat_inference(self):
        with patch("dashboard.predict", side_effect=AssertionError("unexpected prediction")):
            self.action("preset", 1)
            self.action("rail", True)
            self.action("page", "Evaluasi")
            self.action("edit")
            self.assertEqual(self.state["draft"], sample(True))
            self.state["draft"]["AGE"] = 40
            self.assertEqual(self.state["active"]["row"], sample(True))
            self.action("reset")
            self.assertTrue(self.state["rail"])
            self.assertEqual(self.state["draft"], sample())
            self.assertEqual(self.state["active"]["label"], 0)

    def test_input_validation(self):
        for invalid in ({}, dict(sample(), AGE=float("nan")), dict(sample(), PAY_AMT1=-10),
                        dict(sample(), BILL_AMT4=float("inf")), dict(sample(), PAY_0=2.5)):
            self.action("submit", invalid)
            self.assertTrue(self.state["error"])
            self.assertEqual(self.state["active"]["row"], sample())
        row = dict(sample(), BILL_AMT1=-1200)
        self.assertTrue(valid_row(row, self.bundle))
        self.action("submit", row)
        self.assertEqual(self.state["active"]["row"], row)
        self.assertEqual(self.state["active"]["score"], predict(self.bundle, row)[0])

    def test_month_order_and_codes(self):
        self.assertEqual([m["month"] for m in HISTORY],
                         ["September", "Agustus", "Juli", "Juni", "Mei", "April"])
        for i, month in enumerate(HISTORY, 1):
            self.assertEqual(month["status"], "PAY_0" if i == 1 else f"PAY_{i}")
            self.assertEqual(month["bill"], f"BILL_AMT{i}")
            self.assertEqual(month["paid"], f"PAY_AMT{i}")
        codes = category_codes(self.bundle)
        self.assertEqual(set(codes), {"SEX", "EDUCATION", "MARRIAGE", *(m["status"] for m in HISTORY)})
        for key, options in codes.items():
            for code in options:
                self.assertTrue(valid_row({**sample(), key: code}, self.bundle))
            self.assertFalse(valid_row({**sample(), key: max(options)+1}, self.bundle))

    def test_invalid_drafts_never_replace_previous_prediction(self):
        self.action("preset", 1)
        self.action("edit")
        previous = self.state["active"]
        invalid = [dict(sample(), **{key: None}) for key in self.bundle["features"]]
        invalid += [dict(sample(), **change) for change in (
            {"AGE": True}, {"AGE": -1}, {"LIMIT_BAL": 0}, {"AGE": 32.5},
            {"EDUCATION": 7}, {"SEX": 0}, {"MARRIAGE": 4}, {"PAY_0": -3},
            {"PAY_6": 9}, {"BILL_AMT6": 2**53}, {"PAY_AMT2": "0"}, {"extra": 1},
        )]
        with patch("dashboard.predict") as inference:
            for row in invalid:
                self.action("submit", row)
                self.assertTrue(self.state["error"])
                self.assertIs(self.state["active"], previous)
                self.assertEqual(self.state["page"], "Simulasi")
            inference.assert_not_called()

    def test_preserve_incomplete_draft_then_submit_and_reset(self):
        self.action("preset", 1)
        self.action("edit")
        original = self.state["active"]
        draft = dict(sample(True), AGE=None, BILL_AMT1=-250)
        with patch("dashboard.predict", wraps=predict) as inference:
            for kind, value in (("rail", True), ("page", "Evaluasi")):
                apply_action(self.state, dict(type=kind, value=value, draft=draft), self.bundle)
            for page in ("Faktor Model", "Ringkasan", "Simulasi"):
                self.action("page", page)
                self.assertEqual(self.state["draft"], draft)
                self.assertIs(self.state["active"], original)
            inference.assert_not_called()
            row = dict(draft, AGE=45, PAY_0=-2, PAY_2=-1)
            self.action("submit", dict(reversed(row.items())))
            inference.assert_called_once()
            self.assertEqual(list(inference.call_args.args[1]), self.bundle["features"])
            self.assertEqual(self.state["page"], "Ringkasan")
            self.assertIsNone(self.state["selected"])
            self.assertEqual(self.state["active"]["score"], predict(self.bundle, row)[0])
            self.action("edit")
            self.assertEqual(self.state["draft"], row)
            self.action("reset")
            self.assertEqual(self.state["selected"], 0)
            self.assertEqual(self.state["draft"], sample())
            self.assertEqual(self.state["active"], self.state["presets"][0])
            self.assertTrue(self.state["rail"])
            inference.assert_called_once()

    def test_report_sources(self):
        data = reports()
        self.assertEqual(len(data["models"]), 5)
        self.assertEqual(sum(r["six"] for r in data["models"]), 3)
        self.assertEqual({r["fitur"] for r in data["factors"]}, set(self.bundle["features"]))
        best = max(data["validation"], key=lambda r: float(r["F1"]))
        test = next(r for r in data["models"] if r["model"] == self.bundle["name"])
        self.assertEqual(best["kandidat"], "K07")
        self.assertEqual(data["validation"][0], best)
        self.assertNotEqual(best["F1"], test["F1"])
        self.assertEqual(data["factors"][0]["fitur"], "PAY_0")
        self.assertLess(float(data["factors"][-1]["rata_rata"]), 0)
        for row in [best, test]:
            self.assertEqual(float(row["threshold"]), self.bundle["threshold"])

    def test_failed_prediction_keeps_results_and_sessions_separate(self):
        other = initial_state(self.bundle)
        self.action("preset", 1)
        self.action("edit")
        self.state["draft"]["AGE"] = 45
        self.assertEqual(self.state["presets"][1]["row"], sample(True))
        with patch("dashboard.predict", side_effect=ValueError("invalid")):
            self.action("submit", self.state["draft"])
        self.assertTrue(self.state["error"])
        self.assertEqual(self.state["selected"], 1)
        self.assertEqual(self.state["active"]["row"], sample(True))
        self.assertEqual(self.state["draft"]["AGE"], 45)
        self.assertEqual(other["draft"], sample())
        self.assertEqual(other["active"]["label"], 0)
        self.action("reset")
        self.assertEqual(self.state["error"], "")
        self.assertEqual(self.state["draft"], sample())

    def test_missing_reports_do_not_produce_metrics(self):
        with patch("dashboard.ROOT", ROOT / "missing-report-folder"):
            self.assertEqual(reports(), dict(validation=[], factors=[], models=[]))

    def test_apptest_session_and_rerun(self):
        app = AppTest.from_file(str(ROOT / "app.py"), default_timeout=20).run()
        self.assertFalse(app.exception)
        self.assertFalse(app.error)
        session = app.session_state["credit"]
        self.assertEqual(session["page"], "Ringkasan")
        self.assertEqual(session["selected"], 0)
        self.assertEqual(len(session["presets"]), 2)
        for index in (1, 0):
            apply_action(session, {"type": "preset", "value": index}, self.bundle)
            app.run()
            self.assertFalse(app.exception)
            self.assertEqual(app.session_state["credit"]["active"]["label"], index)
        for action in (dict(type="edit"), dict(type="page", value="Evaluasi", draft=dict(sample(), AGE=None)),
                       dict(type="page", value="Simulasi")):
            apply_action(app.session_state["credit"], action, self.bundle)
            app.run()
            self.assertFalse(app.exception)
        self.assertIsNone(app.session_state["credit"]["draft"]["AGE"])
        self.assertEqual(app.session_state["credit"]["active"]["row"], sample())


if __name__ == "__main__":
    unittest.main()
