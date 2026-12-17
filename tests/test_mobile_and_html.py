import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = ROOT / "index.html"
PACIENTE_HTML = ROOT / "paciente.html"
PATIENT_APP_JS = ROOT / "js" / "patientApp.js"
LAYOUT_CSS = ROOT / "css" / "layout.css"
PRINT_CSS = ROOT / "css" / "print.css"
THEME_CSS = ROOT / "css" / "theme.css"
HISTORICO_JS = ROOT / "js" / "tabs" / "historico.js"


def test_viewport_meta_tag_present():
    for html_file in (INDEX_HTML, PACIENTE_HTML):
        html = html_file.read_text(encoding="utf-8")
        assert re.search(
            r'<meta\s+name=["\']viewport["\']\s+content=["\']width=device-width,\s*initial-scale=1\.0["\']\s*/?>',
            html,
        ), f"Meta tag viewport obrigatória ausente em {html_file.name}"


def test_patient_view_does_not_expose_clinical_risk_rules():
    html = PACIENTE_HTML.read_text(encoding="utf-8")
    js = PATIENT_APP_JS.read_text(encoding="utf-8")
    for forbidden in ("regraRisco", "orientacaoManejo", "card-risk", "badge-risk-high", "RISCO ALTO"):
        assert forbidden not in html, f"Regra clínica '{forbidden}' não deve aparecer em paciente.html"
        assert forbidden not in js, f"Regra clínica '{forbidden}' não deve ser renderizada em patientApp.js"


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


def test_ai_exam_extraction_technical_note_removed():
    historico_code = HISTORICO_JS.read_text(encoding="utf-8")
    assert "Nota sobre leitura automática de exames" not in historico_code
    assert "agente de IA" not in historico_code
    assert "extração puramente programática" not in historico_code


def test_demo_notices_present_in_doctor_and_patient_views():
    index_html = INDEX_HTML.read_text(encoding="utf-8")
    patient_js = PATIENT_APP_JS.read_text(encoding="utf-8")
    assert "Ambiente de demonstração com dados simulados" in index_html
    assert "Formulário demonstrativo: preencha apenas com dados fictícios." in patient_js


def test_aba4_mirrored_chart_and_accessible_rows():
    historico_code = HISTORICO_JS.read_text(encoding="utf-8")
    layout_css = LAYOUT_CSS.read_text(encoding="utf-8")
    assert "data-select-indicator" in historico_code
    assert 'tabindex="0"' in historico_code
    assert "buildWhoPercentileSvg" in historico_code
    assert "buildLineReferenceSvg" in historico_code
    assert "buildBarsSvg" in historico_code
    assert "shouldShowWhoPercentile" in historico_code
    assert "computeReferenceRangePercentile" not in historico_code
    assert ".selectable-row" in layout_css
    assert ".mirror-chart-svg" in layout_css
