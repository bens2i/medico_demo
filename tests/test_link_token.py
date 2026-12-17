from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_link_codec_exists():
    assert (ROOT / "js" / "linkCodec.js").exists()
