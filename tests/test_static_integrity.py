import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = ROOT / "index.html"
PACIENTE_HTML = ROOT / "paciente.html"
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
        ROOT / "paciente.html",
        ROOT / "apps_script" / "Code.gs",
        ROOT / "css" / "theme.css",
        ROOT / "css" / "layout.css",
        ROOT / "css" / "print.css",
        ROOT / "js" / "config.js",
        ROOT / "js" / "sheetsClient.js",
        ROOT / "js" / "data" / "specialties.js",
        ROOT / "js" / "linkCodec.js",
        ROOT / "js" / "percentileEngine.js",
        ROOT / "js" / "state.js",
        ROOT / "js" / "combobox.js",
        ROOT / "js" / "clinicalEngine.js",
        ROOT / "js" / "tabs" / "configTriagem.js",
        ROOT / "js" / "tabs" / "painelMedico.js",
        ROOT / "js" / "tabs" / "posConsulta.js",
        ROOT / "js" / "tabs" / "historico.js",
        ROOT / "js" / "patientApp.js",
        ROOT / "js" / "app.js",
    ]
    for path in required_paths:
        assert path.exists(), f"Arquivo obrigatório ausente: {path.relative_to(ROOT)}"


def test_html_links_and_scripts_are_relative_and_exist_on_disk():
    for html_file in (INDEX_HTML, PACIENTE_HTML):
        html = html_file.read_text(encoding="utf-8")
        hrefs = re.findall(r'<link[^>]+href=["\']([^"\']+)["\']', html)
        srcs = re.findall(r'<script[^>]+src=["\']([^"\']+)["\']', html)

        assert len(hrefs) >= 2, f"Esperado ao menos 2 folhas de estilo em {html_file.name}"
        assert len(srcs) >= 3, f"Esperado ao menos 3 scripts em {html_file.name}"

        for asset in hrefs + srcs:
            assert not asset.startswith(("http://", "https://", "//", "/")), (
                f"Caminho absoluto ou externo proibido em {html_file.name}: {asset}"
            )
            asset_path = (ROOT / asset).resolve()
            assert asset_path.exists(), f"Asset referenciado em {html_file.name} não existe: {asset}"


def test_no_forbidden_patterns_in_source_files():
    source_files = (
        [INDEX_HTML, PACIENTE_HTML]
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


def test_patient_page_is_stateless_and_separated_from_doctor():
    html = PACIENTE_HTML.read_text(encoding="utf-8")
    patient_js = (ROOT / "js" / "patientApp.js").read_text(encoding="utf-8")
    for storage_api in ("localStorage", "sessionStorage", "document.cookie"):
        assert storage_api not in html, f"{storage_api} proibido em paciente.html"
        assert storage_api not in patient_js, f"{storage_api} proibido em js/patientApp.js"
    assert "linkCodec.js" in html, "paciente.html deve carregar ./js/linkCodec.js"
    assert "csvCodec.js" not in html, "paciente.html não deve depender de csvCodec.js"


def test_tab1_order_editor_before_generate_link():
    cfg_js = (ROOT / "js" / "tabs" / "configTriagem.js").read_text(encoding="utf-8")
    pos_contacts = cfg_js.find('id="clinic-whatsapp"')
    pos_editor = cfg_js.find('data-action="toggle-add-q"')
    pos_link_card = cfg_js.find("2. Gerar Link de Triagem")
    assert pos_contacts != -1 and pos_editor != -1 and pos_link_card != -1
    assert pos_contacts < pos_editor < pos_link_card, (
        "Ordem obrigatória violada na Aba 1: Contatos + Editor de Perguntas devem vir antes de Gerar Link de Triagem"
    )
    assert "patient-return-combobox" in cfg_js, "Combobox pesquisável de pacientes obrigatório no Retorno"
    assert "Clique aqui para preencher o formulário" in cfg_js, "Link âncora limpo obrigatório na Aba 1"


def test_new_feature_contracts_across_tabs():
    patient_js = (ROOT / "js" / "patientApp.js").read_text(encoding="utf-8")
    for field_label in ("Nome completo", "Data de nascimento", "Endereço", "Escola onde estuda", "Atividades que pratica"):
        assert field_label in patient_js, f"Campo cadastral obrigatório ausente em patientApp.js: {field_label}"
    assert "submit-triage" in patient_js
    assert "Este link já foi preenchido ou expirou." in patient_js
    assert "Formulário demonstrativo: preencha apenas com dados fictícios." in patient_js

    cfg_js = (ROOT / "js" / "tabs" / "configTriagem.js").read_text(encoding="utf-8")
    assert "generate-token-link" in cfg_js
    assert "retorno-sheets-triage-select" in cfg_js
    assert "retorno-prev-json-upload" not in cfg_js

    painel_js = (ROOT / "js" / "tabs" / "painelMedico.js").read_text(encoding="utf-8")
    assert "Ficha Completa da Anamnese" in painel_js
    assert "Exportação para Prontuário" in painel_js
    assert "medico-sheets-triages" in painel_js
    assert "Carregar Exemplo" in painel_js
    assert "medico-json-upload" not in painel_js
    assert "Baixar .json da Consulta" not in painel_js

    pos_js = (ROOT / "js" / "tabs" / "posConsulta.js").read_text(encoding="utf-8")
    assert "+ Novo Kit de Orientação" in pos_js

    hist_js = (ROOT / "js" / "tabs" / "historico.js").read_text(encoding="utf-8")
    assert "PercentileEngine" in hist_js
    assert "percentile-legend" in hist_js
