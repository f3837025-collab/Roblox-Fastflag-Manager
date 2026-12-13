"""Integrity checks for the separate, non-operational reference import."""
import json
from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / "src/gui/ui"


def catalog():
    script = (UI / "catalog-data.js").read_text(encoding="utf-8")
    return json.loads(script.split("window.FFM_REFERENCE_CATALOG = ", 1)[1].rstrip(";\n"))


class ReferenceCatalogTests(unittest.TestCase):
    def test_import_counts_and_unique_names(self):
        data = catalog()
        names = [flag["name"] for flag in data["flags"]]
        self.assertEqual(len(names), 589)
        self.assertEqual(names, sorted(set(names)))
        self.assertEqual(data["input_count"], 856)
        self.assertEqual(data["duplicates_removed"], 267)
        self.assertEqual(data["input_count"], len(names) + data["duplicates_removed"])

    def test_reference_has_no_values_or_addresses(self):
        data = catalog()
        self.assertEqual(data["status"], "unverified")
        for flag in data["flags"]:
            self.assertEqual(set(flag), {"name", "type", "in_baseline"})
            self.assertRegex(flag["name"], r"^(DFFlag|FFlag|DFInt|FInt)[A-Za-z0-9_]+$")
            self.assertEqual(flag["type"], "bool" if "Flag" in flag["name"][:6] else "int")
            self.assertIsInstance(flag["in_baseline"], bool)

    def test_baseline_comparison_is_consistent(self):
        baseline = (ROOT / "src/data/FFlags_baseline.hpp").read_text(encoding="utf-8")
        version = re.search(r'ClientVersion\s*=\s*"([^"]+)"', baseline).group(1)
        if version != catalog()["baseline_version"]:
            self.skipTest("Reference membership is a snapshot of a different baseline build")
        names = set(re.findall(r"uintptr_t\s+(\w+)\s*=", baseline))
        for flag in catalog()["flags"]:
            clean = re.sub(r"^(DFFlag|FFlag|DFInt|FInt)", "", flag["name"])
            self.assertEqual(flag["in_baseline"], clean in names)
        self.assertEqual(sum(not flag["in_baseline"] for flag in catalog()["flags"]), 350)

    def test_local_assets_are_wired_and_bundled(self):
        html = (UI / "index.html").read_text(encoding="utf-8")
        for asset in ("catalog.css", "catalog-data.js", "catalog.js"):
            self.assertIn('"' + asset + '"', html)
            self.assertTrue((UI / asset).is_file())
        self.assertLess(html.index('src="catalog-data.js"'), html.index('src="catalog.js"'))
        self.assertIn('f"--add-data=src/gui/ui{separator}src/gui/ui"', (ROOT / "build_exe.py").read_text())

    def test_ui_does_not_call_application_api(self):
        script = (UI / "catalog.js").read_text(encoding="utf-8")
        self.assertNotIn("pywebview", script)
        self.assertNotIn("innerHTML", script)
        self.assertNotIn("fetch(", script)


if __name__ == "__main__":
    unittest.main()
