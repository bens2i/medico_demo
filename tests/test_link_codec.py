import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK_CODEC_JS = ROOT / "js" / "linkCodec.js"
NODE_BIN = shutil.which("node")


def run_node_json(js_snippet: str):
    assert NODE_BIN is not None, "Node.js é necessário para executar testes round-trip de linkCodec.js"
    script = f"""
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync({json.dumps(str(LINK_CODEC_JS))}, 'utf8');
const sandbox = {{
  window: {{}},
  TextEncoder,
  TextDecoder,
  Buffer,
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  atob: (s) => Buffer.from(s, 'base64').toString('binary')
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


def test_link_codec_file_exists_and_exports_contract():
    content = LINK_CODEC_JS.read_text(encoding="utf-8")
    for symbol in (
        "global.LinkCodec",
        "encodeLinkPayload",
        "decodeLinkPayload",
        "buildLinkPayloadFromState",
        "buildPatientLink",
        "buildResponseMessage",
        "parseResponseMessage",
        "===TRIAGEM_INICIO===",
        "===TRIAGEM_FIM===",
    ):
        assert symbol in content, f"Símbolo ausente em linkCodec.js: {symbol}"


def test_url_payload_roundtrip_accents_emojis_and_privacy():
    res = run_node_json(
        """
        const specialty = {
          id: "pediatria",
          nome: "Pediatria",
          clinicaFicticia: "Clínica Crescer — São Paulo 🩺",
          medicoFicticio: "Dra. Júlia Conceição",
          paciente: { nome: "João Pedro Ávila", idade: "5 anos" },
          triagemBaseAnterior: {
            queixaAnterior: "Tosse seca há 2 dias",
            medicamentos: ["Sorine nasal"],
            alergias: ["Dipirona"],
            condicoesCronicas: ["Rinite alérgica"]
          },
          perguntasEspecificas: []
        };
        const spState = {
          perguntasConfig: [
            {
              id: "febre",
              label: "Teve febre acima de 38,5°C?",
              tipo: "radio",
              opcoes: ["Não", "Sim, hoje"],
              respostaAnterior: "Não",
              regraRisco: {
                gatilhos: ["Sim"],
                nivel: "alto",
                orientacaoManejo: "Avaliar sinais de alarme e hidratação."
              }
            },
            {
              id: "custom_sono",
              label: "Como está o sono? 😴",
              tipo: "text",
              opcoes: [],
              respostaAnterior: ""
            }
          ],
          triagemAtual: {
            queixaAtual: "Tosse e coriza leve",
            medicamentos: ["Sorine nasal", "Vitamina D"],
            alergias: ["Dipirona"],
            condicoesCronicas: ["Rinite alérgica"],
            respostasEspecificas: { febre: "Não" }
          }
        };

        const payload = LinkCodec.buildLinkPayloadFromState(
          specialty,
          spState,
          "retorno",
          { whatsapp: "+55 (11) 98765-4321", email: "recepcao@clinica.com.br" }
        );
        const link = LinkCodec.buildPatientLink("https://bens2i.com/medico_demo/paciente.html", payload);
        const rawJson = LinkCodec.decodeBase64Url(link.split("#d=")[1]);
        const decoded = LinkCodec.decodeLinkPayload(link);
        return { link, rawJson, decoded };
        """
    )

    assert "#d=" in res["link"]
    # Base64URL não deve conter +, / ou = no token
    token = res["link"].split("#d=")[1]
    assert "+" not in token and "/" not in token and "=" not in token

    # Regra de privacidade clínica: nunca expor regraRisco ou orientacaoManejo na URL
    assert "regraRisco" not in res["rawJson"]
    assert "orientacaoManejo" not in res["rawJson"]
    assert "gatilhos" not in res["rawJson"]

    dec = res["decoded"]
    assert dec["v"] == "1"
    assert dec["e"] == "pediatria"
    assert dec["c"] == "Clínica Crescer — São Paulo 🩺"
    assert dec["w"] == "5511987654321"
    assert dec["em"] == "recepcao@clinica.com.br"
    assert dec["md"] == "r"
    assert dec["p"]["n"] == "João Pedro Ávila"

    by_id = {q["i"]: q for q in dec["q"]}
    assert by_id["queixa"]["a"] == "Tosse e coriza leve"
    assert by_id["medicamentos"]["a"] == "Sorine nasal; Vitamina D"
    assert by_id["febre"]["a"] == "Não"
    assert by_id["custom_sono"]["l"] == "Como está o sono? 😴"
    assert by_id["custom_sono"]["a"] == ""


def test_response_block_roundtrip_and_mantido_vs_alterado():
    res = run_node_json(
        """
        const linkPayload = {
          v: "1",
          e: "cardiologia",
          c: "Clínica Coração",
          m: "Dr. André",
          w: "5511999999999",
          em: "contato@coracao.com",
          md: "r",
          dt: "16/12/2026",
          p: { n: "Carlos Eduardo", i: "58 anos" },
          q: []
        };

        const responses = [
          { i: "queixa", l: "Queixa principal", a: "Check-up", v: "Dor no peito ao subir escadas 😰", st: "alterado" },
          { i: "alergias", l: "Alergias", a: "AAS", v: "AAS", st: "mantido" },
          { i: "custom_1", l: "Medição de PA em casa", a: "", v: "150x95 mmHg", st: "alterado" }
        ];

        const built = LinkCodec.buildResponseMessage(linkPayload, responses, "Cardiologia");
        // Simula texto extra e quebras de linha adicionadas no WhatsApp
        const pasted = "Bom dia! Segue minha triagem:\\n" + built.text + "\\nObrigado!";
        const parsed = LinkCodec.parseResponseMessage(pasted);
        return { built, parsed };
        """
    )

    text = res["built"]["text"]
    assert "===TRIAGEM_INICIO===" in text
    assert "===TRIAGEM_FIM===" in text
    assert "[Alterado]" in text
    assert "[Mantido]" in text

    parsed = res["parsed"]
    assert parsed["e"] == "cardiologia"
    assert parsed["md"] == "r"
    assert parsed["p"]["n"] == "Carlos Eduardo"
    assert len(parsed["r"]) == 3
    assert parsed["r"][0]["v"] == "Dor no peito ao subir escadas 😰"
    assert parsed["r"][0]["st"] == "alterado"
    assert parsed["r"][1]["st"] == "mantido"
    assert parsed["r"][2]["i"] == "custom_1"
    assert parsed["r"][2]["v"] == "150x95 mmHg"
