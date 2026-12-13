import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = ROOT / "index.html"
SPECIALTIES_JS = ROOT / "js" / "data" / "specialties.js"

FORBIDDEN_PATTERNS = [
    r"\beval\s*\(",
    r"GEMINI_API_KEY",
    r"generativelanguage\.googleapis\.com",
    r"api\.openai\.com",
    r"google-genai",
    r"https?://cdn\.",
    r"https?://unpkg\.com",
    r"https?://cdnjs\.cloudflare\.com",
]


def test_required_project_structure_exists():
    required_paths = [
        ROOT / "GEMINI.md",
        ROOT / ".gitignore",
        ROOT / "index.html",
        ROOT / "css" / "theme.css",
        ROOT / "css" / "layout.css",
        ROOT / "css" / "print.css",
        ROOT / "js" / "data" / "specialties.js",
        ROOT / "js" / "state.js",
        ROOT / "js" / "combobox.js",
        ROOT / "js" / "clinicalEngine.js",
        ROOT / "js" / "tabs" / "preConsulta.js",
        ROOT / "js" / "tabs" / "painelMedico.js",
        ROOT / "js" / "tabs" / "posConsulta.js",
        ROOT / "js" / "tabs" / "historico.js",
        ROOT / "js" / "app.js",
    ]
    for path in required_paths:
        assert path.exists(), f"Arquivo obrigatório ausente: {path.relative_to(ROOT)}"


def test_index_html_links_and_scripts_exist_on_disk():
    html = INDEX_HTML.read_text(encoding="utf-8")
    hrefs = re.findall(r'<link[^>]+href=["\']([^"\']+)["\']', html)
    srcs = re.findall(r'<script[^>]+src=["\']([^"\']+)["\']', html)

    assert len(hrefs) >= 3, "Esperado ao menos 3 folhas de estilo em index.html"
    assert len(srcs) >= 9, "Esperado ao menos 9 scripts em index.html"

    for asset in hrefs + srcs:
        assert not asset.startswith(("http://", "https://", "//")), (
            f"Dependência externa proibida encontrada em index.html: {asset}"
        )
        asset_path = ROOT / asset
        assert asset_path.exists(), f"Asset referenciado em index.html não existe: {asset}"


def test_no_forbidden_patterns_in_source_files():
    source_files = (
        [INDEX_HTML]
        + list((ROOT / "css").rglob("*.css"))
        + list((ROOT / "js").rglob("*.js"))
    )
    for file_path in source_files:
        content = file_path.read_text(encoding="utf-8")
        for pattern in FORBIDDEN_PATTERNS:
            assert not re.search(pattern, content), (
                f"Padrão proibido '{pattern}' encontrado em {file_path.relative_to(ROOT)}"
            )


def test_specialties_js_is_valid_strict_json():
    raw = SPECIALTIES_JS.read_text(encoding="utf-8").strip()
    prefix = "window.SPECIALTIES_DATA ="
    assert raw.startswith(prefix), "specialties.js deve começar com 'window.SPECIALTIES_DATA ='"
    json_payload = raw[len(prefix):].strip()
    if json_payload.endswith(";"):
        json_payload = json_payload[:-1].strip()
    parsed = json.loads(json_payload)
    assert isinstance(parsed, list), "window.SPECIALTIES_DATA deve ser um array JSON"
