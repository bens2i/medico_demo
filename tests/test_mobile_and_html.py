import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = ROOT / "index.html"
LAYOUT_CSS = ROOT / "css" / "layout.css"
PRINT_CSS = ROOT / "css" / "print.css"
THEME_CSS = ROOT / "css" / "theme.css"
HISTORICO_JS = ROOT / "js" / "tabs" / "historico.js"


def test_viewport_meta_tag_present():
    html = INDEX_HTML.read_text(encoding="utf-8")
    assert re.search(
        r'<meta\s+name=["\']viewport["\']\s+content=["\']width=device-width,\s*initial-scale=1\.0["\']\s*/?>',
        html,
    ), "Meta tag viewport obrigatória ausente em index.html"


def test_mobile_first_css_rules():
    layout = LAYOUT_CSS.read_text(encoding="utf-8")
    assert "overflow-x: hidden" in layout, "overflow-x: hidden obrigatório em layout.css"
    assert "box-sizing: border-box" in layout, "box-sizing: border-box obrigatório em layout.css"
    assert "768px" in layout, "Media query de 768px obrigatória em layout.css"
    assert "min-height: 44px" in layout, "Alvos de toque com min-height: 44px obrigatórios em layout.css"
    assert "overflow-x: auto" in layout, "Container responsivo de tabela (overflow-x: auto) obrigatório"


def test_theme_tokens_for_risk_and_change():
    theme = THEME_CSS.read_text(encoding="utf-8")
    for token in ("--risk-high", "--risk-mod", "--change-accent"):
        assert token in theme, f"Token de cor obrigatório ausente em theme.css: {token}"


def test_print_css_has_media_print():
    print_css = PRINT_CSS.read_text(encoding="utf-8")
    assert "@media print" in print_css, "@media print obrigatório em print.css"


def test_ai_exam_extraction_technical_note_present():
    historico_code = HISTORICO_JS.read_text(encoding="utf-8")
    assert "Nota sobre leitura automática de exames" in historico_code
    assert "agente de IA" in historico_code
    assert "extração puramente programática" in historico_code
