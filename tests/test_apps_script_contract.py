from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_apps_script_skeleton_exists():
    assert (ROOT / "apps_script" / "Code.gs").exists()
    assert (ROOT / "js" / "config.js").exists()
    assert (ROOT / "js" / "sheetsClient.js").exists()
