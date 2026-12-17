import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK_CODEC_JS = ROOT / "js" / "linkCodec.js"
NODE_BIN = shutil.which("node")


def run_node_json(js_snippet: str):
    assert NODE_BIN is not None, "Node.js é necessário para executar testes de linkCodec.js"
    script = f"""
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync({json.dumps(str(LINK_CODEC_JS))}, 'utf8');
const sandbox = {{
  window: {{}}
}};
sandbox.globalThis = sandbox.window;
vm.runInNewContext(code, sandbox);
const LinkCodec = sandbox.window.LinkCodec;
const result = (function() {{
{js_snippet}
}})();
process.stdout.write(JSON.stringify(result));
"""
    proc = subprocess.run(
        [NODE_BIN, "-e", script],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


def test_link_codec_uses_token_and_removes_hash_and_manual_json_download():
    content = LINK_CODEC_JS.read_text(encoding="utf-8")
    assert "#d=" not in content, "Hash #d= não deve mais existir em linkCodec.js"
    assert "downloadTriageJson" not in content, "Download manual de .json não deve existir em linkCodec.js"
    assert "compressToBase64Url" not in content, "Compressão LZ para URL não deve existir em linkCodec.js"
    for symbol in (
        "TOKEN_REGEX",
        "isValidToken",
        "generateDisposableToken",
        "extractTokenFromUrl",
        "buildPatientTokenLink",
        "sanitizePayload",
    ):
        assert symbol in content, f"Símbolo ausente em linkCodec.js: {symbol}"


def test_disposable_token_generation_validation_and_url_format():
    res = run_node_json(
        """
        const t10 = LinkCodec.generateDisposableToken();
        const t8 = LinkCodec.generateDisposableToken(8);
        const t12 = LinkCodec.generateDisposableToken(12);
        const url = LinkCodec.buildPatientTokenLink("https://bens2i.com/medico_demo/paciente.html", t10);
        const extracted = LinkCodec.extractTokenFromUrl(url);
        const invalidShort = LinkCodec.isValidToken("abc1234");
        const invalidLong = LinkCodec.isValidToken("abcdefghijklm");
        const invalidChars = LinkCodec.isValidToken("abc_12345!");
        const extractedInvalid = LinkCodec.extractTokenFromUrl("https://bens2i.com/medico_demo/paciente.html?t=bad!");

        let rejectedBuild = false;
        try {
          LinkCodec.buildPatientTokenLink("https://bens2i.com/medico_demo/paciente.html", "curto");
        } catch (e) {
          rejectedBuild = true;
        }
        return { t10, t8, t12, url, extracted, invalidShort, invalidLong, invalidChars, extractedInvalid, rejectedBuild };
        """
    )

    assert re.fullmatch(r"[A-Za-z0-9]{10}", res["t10"])
    assert re.fullmatch(r"[A-Za-z0-9]{8}", res["t8"])
    assert re.fullmatch(r"[A-Za-z0-9]{12}", res["t12"])
    assert res["url"] == f"https://bens2i.com/medico_demo/paciente.html?t={res['t10']}"
    assert res["extracted"] == res["t10"]
    assert res["invalidShort"] is False
    assert res["invalidLong"] is False
    assert res["invalidChars"] is False
    assert res["extractedInvalid"] == ""
    assert res["rejectedBuild"] is True


def test_payload_sanitization_strips_risk_rules_and_merges_return():
    res = run_node_json(
        """
        const specialty = {
          id: "pediatria",
          nome: "Pediatria",
          clinicaFicticia: "Clínica Crescer",
          medicoFicticio: "Dra. Júlia",
          paciente: {
            id: "ped_1",
            nome: "João Pedro",
            sexo: "M",
            dataNascimento: "18/07/2021",
            endereco: "Rua A, 10",
            escolaOuOcupacao: "Escola Girassol",
            atividades: "Natação"
          },
          triagemBaseAnterior: {
            queixaAnterior: "Tosse",
            medicamentos: ["Sorine"],
            alergias: ["Dipirona"],
            condicoesCronicas: ["Rinite"]
          },
          perguntasEspecificas: []
        };
        const spState = {
          perguntasConfig: [
            {
              id: "febre",
              label: "Teve febre?",
              tipo: "radio",
              opcoes: ["Não", "Sim"],
              respostaAnterior: "Não",
              regraRisco: {
                gatilhos: ["Sim"],
                nivel: "alto",
                orientacaoManejo: "SECRETO"
              }
            }
          ]
        };
        const payload = LinkCodec.buildLinkPayloadFromState(specialty, spState, "retorno", { whatsapp: "5511999999999", email: "a@b.com" });
        const serialized = JSON.stringify(payload);

        const sheetRecord = {
          triagemId: "trg_abc1234567",
          token: "AbCdEf1234",
          especialidadeId: "pediatria",
          modo: "primeira_consulta",
          pacienteNome: "Lucas Mendes",
          pacienteDataNasc: "10/04/2020",
          resumo: {
            paciente: {
              nome: "Lucas Mendes",
              dataNascimento: "10/04/2020",
              endereco: "Rua B, 20",
              escolaOuOcupacao: "Colégio Sol",
              atividades: "Futebol"
            },
            respostas: [
              { id: "queixa", secao: "base", pergunta: "Queixa", tipo: "textarea", opcoes: [], valorAnterior: "", valorAtual: "Tosse seca", status: "novo" },
              { id: "febre", secao: "especifica", pergunta: "Teve febre?", tipo: "radio", opcoes: ["Não", "Sim"], valorAnterior: "", valorAtual: "Não", status: "novo" }
            ]
          },
          criadoEm: "2026-12-17T10:00:00Z"
        };
        const returnPayload = LinkCodec.buildReturnPayloadFromTriage(sheetRecord, specialty, spState, { whatsapp: "5511999999999", email: "a@b.com" });
        return { serialized, returnPayload };
        """
    )

    assert "regraRisco" not in res["serialized"]
    assert "orientacaoManejo" not in res["serialized"]
    assert "gatilhos" not in res["serialized"]

    ret = res["returnPayload"]
    assert ret["md"] == "r"
    assert ret["p"]["n"] == "Lucas Mendes"
    by_id = {q["i"]: q for q in ret["q"]}
    assert by_id["queixa"]["a"] == "Tosse seca"
    assert by_id["febre"]["a"] == "Não"
