"""Cross-file product consistency and palette checks; no native GUI imports."""
import ast
from pathlib import Path
import re
import tempfile
import unittest
from unittest.mock import patch
import importlib.util


ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / "src/gui/ui"


def text(relative):
    return (ROOT / relative).read_text(encoding="utf-8")


def luminance(color):
    values = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in values]
    return sum(a * b for a, b in zip(linear, (0.2126, 0.7152, 0.0722)))


class LegionBrandingTests(unittest.TestCase):
    def test_window_and_documents_use_legion(self):
        html = text("src/gui/ui/index.html")
        self.assertIn("<title>Legion Manager</title>", html)
        self.assertIn('class="titlebar-title">Legion Manager</span>', html)
        self.assertNotIn("FFlag Manager", html)
        self.assertIn("title='Legion Manager'", text("src/gui/main_window.py"))
        self.assertIn('APP_NAME = "Legion Manager"', text("src/utils/config.py"))
        self.assertIn("# Legion Manager", text("README.md"))
        self.assertIn("4nti", text("LICENSE"))
        self.assertIn("4anti / 4nti", text("README.md"))

    def test_package_installer_and_updater_agree(self):
        self.assertIn('"--name=LegionManager"', text("build_exe.py"))
        installer = text("installer.iss")
        self.assertIn('#define MyAppName "Legion Manager"', installer)
        self.assertIn('#define MyAppExeName "LegionManager.exe"', installer)
        self.assertIn('Source: "dist\\LegionManager\\*"', installer)
        self.assertIn('OutputBaseFilename=LegionManager_Installer', installer)
        self.assertIn('INSTALLER_ASSET = "LegionManager_Installer.exe"', text("src/utils/updater.py"))
        self.assertIn('files: LegionManager_Installer.exe', text(".github/workflows/release.yml"))
        self.assertIn('dist\\LegionManager\\LegionManager.exe', text(".github/workflows/release.yml"))
        self.assertIn("f3837025-collab/Roblox-Fastflag-Manager", text("src/utils/updater.py"))

    def test_compatibility_identifiers_are_preserved(self):
        self.assertIn('/ ".FFlagManager"', text("src/utils/config.py"))
        self.assertIn('"ffm_layout"', text("src/gui/ui/index.html"))
        self.assertIn('FFlagManager_SingleInstance_Mutex', text("installer.iss"))
        self.assertIn("Pos('FFM.exe', Cmd)", text("installer.iss"))
        self.assertIn("Pos('LegionManager.exe', Cmd)", text("installer.iss"))

    def test_theme_assets_are_local_and_referenced(self):
        self.assertIn('href="legion.css"', text("src/gui/ui/index.html"))
        self.assertTrue((ROOT / "legion_logo.ico").is_file())
        self.assertIn('icon_file = "legion_logo.ico"', text("build_exe.py"))
        self.assertIn('SetupIconFile=legion_logo.ico', text("installer.iss"))
        self.assertIn('"ui_theme": "legion"', text("src/utils/config.py"))
        for theme in ("legion", "ember", "frost"):
            self.assertIn('value="' + theme + '"', text("src/gui/ui/index.html"))
            self.assertIn('data-legion-theme="' + theme + '"', text("src/gui/ui/index.html"))
        self.assertIn('prefers-reduced-motion', text("src/gui/ui/legion.css"))

    def test_palette_text_contrast(self):
        css = text("src/gui/ui/legion.css")
        for theme in ("legion", "ember", "frost"):
            block = re.search(r"^body\.theme-" + theme + r"\s*\{([^}]+)\}", css, re.M).group(1)
            colors = dict(re.findall(r"(--[\w-]+):\s*(#[0-9a-fA-F]{6});", block))
            for foreground, background in (("--text", "--bg-card"), ("--text-dim", "--bg-card"),
                                           ("--text-dark", "--bg-card"), ("--btn-ink", "--accent")):
                a, b = sorted((luminance(colors[foreground]), luminance(colors[background])))
                self.assertGreaterEqual((b + 0.05) / (a + 0.05), 4.5, (theme, foreground, background))

    def test_version_patcher_preserves_legion_brand(self):
        spec = importlib.util.spec_from_file_location("legion_update_version", ROOT / "scripts/update_version.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        with tempfile.TemporaryDirectory() as directory:
            svg = Path(directory) / "logo.svg"
            svg.write_text("<text>Legion Manager — v4.3.2</text>", encoding="utf-8")
            with patch.object(module, "SVG_FILE", svg):
                self.assertTrue(module.patch_svg("4.3.3"))
            self.assertEqual(svg.read_text(encoding="utf-8"), "<text>Legion Manager — v4.3.3</text>")

    def test_python_sources_parse(self):
        for relative in ("build_exe.py", "scripts/generate_legion_icon.py", "src/gui/main_window.py",
                         "src/utils/updater.py", "src/utils/config.py", "scripts/update_version.py"):
            ast.parse(text(relative), filename=relative)


if __name__ == "__main__":
    unittest.main()
