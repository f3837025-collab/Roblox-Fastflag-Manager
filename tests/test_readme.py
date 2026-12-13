"""Portable documentation/release regressions; never start native code."""
import importlib.util
from pathlib import Path
import re
import tempfile
import unittest
from unittest.mock import patch
from urllib.parse import unquote
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class ReadmeTests(unittest.TestCase):
    def test_local_links_and_images_exist(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        links = re.findall(r"\]\(([^\s)]+)\)", readme)
        links += re.findall(r'(?:href|src)="([^"]+)"', readme)
        anchors = set(re.findall(r'id="([^"]+)"', readme))
        for link in links:
            if link.startswith(("https://", "http://", "mailto:")):
                continue
            if link.startswith("#"):
                self.assertIn(link[1:], anchors, link)
            else:
                self.assertTrue((ROOT / unquote(link.split("#")[0])).is_file(), link)

    def test_schematic_preview_is_labelled_and_valid_svg(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("не скриншоты", readme)
        svg = ET.parse(ROOT / "docs/assets/themes.svg").getroot()
        namespace = {"svg": "http://www.w3.org/2000/svg"}
        self.assertIsNotNone(svg.find("svg:title", namespace))
        self.assertIsNotNone(svg.find("svg:desc", namespace))
        self.assertIn("not screenshots", svg.find("svg:desc", namespace).text)

    def test_readme_version_badge_still_updates(self):
        spec = importlib.util.spec_from_file_location("readme_update_version", ROOT / "scripts/update_version.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        original = (ROOT / "README.md").read_text(encoding="utf-8")
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "README.md"
            path.write_text(original, encoding="utf-8")
            with patch.object(module, "README_FILE", path):
                self.assertTrue(module.patch_readme("99.0.1"))
                self.assertFalse(module.patch_readme("99.0.1"))
            updated = path.read_text(encoding="utf-8")
            self.assertIn("badge/version-v99.0.1-", updated)
            self.assertIn("docs/assets/themes.svg", updated)

    def test_build_limitations_and_license_remain_visible(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        for notice in ("main.pyw", "не включён", "MAIN_PYW_B64", "не заменяют",
                       "4anti / 4nti", "PolyForm Noncommercial", "LegionManager_Installer.exe"):
            self.assertIn(notice, readme)

    def test_release_uses_tagged_source_without_pushing_main(self):
        workflow = (ROOT / ".github/workflows/release.yml").read_text(encoding="utf-8")
        self.assertIn("ref: ${{ github.sha }}", workflow)
        self.assertNotIn("ref: main", workflow)
        self.assertNotIn("git push", workflow)
        self.assertNotIn("head -1 main.pyw", workflow)
        self.assertIn("files: LegionManager_Installer.exe", workflow)

    def test_portable_ci_runs_the_documentation_and_dom_checks(self):
        workflow = (ROOT / ".github/workflows/ui-checks.yml").read_text(encoding="utf-8")
        for required in ("pull_request:", "contents: read", "tests/test_readme.py",
                         "tests/test_legion_branding.py", "tests/legion_themes.test.cjs",
                         "tests/catalog_ui.test.cjs", "jsdom@31.3.0"):
            self.assertIn(required, workflow)
        self.assertNotIn("MAIN_PYW_B64", workflow)


if __name__ == "__main__":
    unittest.main()
