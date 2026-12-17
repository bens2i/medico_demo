import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CODE_GS = ROOT / "apps_script" / "Code.gs"
CONFIG_JS = ROOT / "js" / "config.js"
SHEETS_CLIENT_JS = ROOT / "js" / "sheetsClient.js"

EXPECTED_SPECIALTIES = [
    "clinica_geral",
    "pediatria",
    "anestesiologia",
    "cardiologia",
    "endocrinologia",
    "dermatologia",
    "oftalmologia",
    "neurologia",
    "urologia",
    "ginecologia",
    "ortopedia",
    "psiquiatria",
    "otorrinolaringologia",
    "gastroenterologia",
]


def test_apps_script_concurrency_retention_and_limits():
    code = CODE_GS.read_text(encoding="utf-8")
    assert "LockService.getScriptLock()" in code
    assert "waitLock(10000)" in code
    assert "releaseLock()" in code
    assert "finally" in code
    assert "RETENTION_DAYS = 7" in code
    assert "MAX_TOKENS_PER_DAY = 50" in code
    assert "MAX_SUBMISSIONS_PER_DAY = 50" in code
    assert "PropertiesService.getScriptProperties()" in code
    assert "function cleanupOldRecords()" in code
    assert "deleteRow(" in code
    assert 'setValue("usado")' in code
    assert 'setValue("expirado")' in code
    assert 'setValue("")' in code
    assert "/^[A-Za-z0-9]{8,12}$/" in code
    assert "regraRisco" in code and "orientacaoManejo" in code


def test_apps_script_closed_list_of_14_specialties():
    code = CODE_GS.read_text(encoding="utf-8")
    for sp_id in EXPECTED_SPECIALTIES:
        assert f'"{sp_id}"' in code, f"Especialidade ausente em Code.gs: {sp_id}"


def test_sheets_client_uses_text_plain_cors_and_explicit_errors():
    client = SHEETS_CLIENT_JS.read_text(encoding="utf-8")
    assert "text/plain;charset=utf-8" in client
    assert "isConfigured" in client
    assert "createToken" in client
    assert "getToken" in client
    assert "submitTriage" in client
    assert "listTriages" in client


def test_no_ai_keys_in_sheets_modules():
    for path in (CODE_GS, CONFIG_JS, SHEETS_CLIENT_JS):
        content = path.read_text(encoding="utf-8")
        for forbidden in (
            r"GEMINI_API_KEY",
            r"google-genai",
            r"generativelanguage\.googleapis\.com",
            r"api\.openai\.com",
        ):
            assert not re.search(forbidden, content), f"Chave/endpoint de IA proibido em {path.name}"
