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
        "compressToBase64Url",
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


def test_lz_compression_reduces_url_length_and_preserves_privacy():
    res = run_node_json(
        """
        const specialty = {
          id: "pediatria",
          nome: "Pediatria",
          clinicaFicticia: "Clínica Crescer — São Paulo 🩺",
          medicoFicticio: "Dra. Júlia Conceição",
          paciente: {
            id: "ped_pac_1",
            nome: "João Pedro Ávila",
            sexo: "M",
            dataNascimento: "18/07/2021",
            endereco: "Rua Bela Cintra, 430 — São Paulo/SP",
            escolaOuOcupacao: "Escola Girassol",
            atividades: "Natação e futebol"
          },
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
        const token = link.split("#d=")[1];
        const rawJson = LinkCodec.decodeBase64Url(token);
        const uncompressedLen = LinkCodec.encodeBase64Url(rawJson).length;
        const decoded = LinkCodec.decodeLinkPayload(link);
        return { link, token, rawJson, uncompressedLen, decoded };
        """
    )

    token = res["token"]
    assert token.startswith("z."), "Payload deve usar compressão LZ com prefixo z."
    assert len(token) < res["uncompressedLen"], "Compressão LZ deve encurtar a URL"
    assert "+" not in token and "/" not in token and "=" not in token

    # Regra de privacidade clínica: nunca expor regraRisco ou orientacaoManejo na URL
    assert "regraRisco" not in res["rawJson"]
    assert "orientacaoManejo" not in res["rawJson"]
    assert "gatilhos" not in res["rawJson"]

    dec = res["decoded"]
    assert dec["e"] == "pediatria"
    assert dec["c"] == "Clínica Crescer — São Paulo 🩺"
    assert dec["w"] == "5511987654321"
    assert dec["em"] == "recepcao@clinica.com.br"
    assert dec["md"] == "r"
    assert dec["p"]["n"] == "João Pedro Ávila"
    assert dec["p"]["dn"] == "18/07/2021"
    assert dec["p"]["esc"] == "Escola Girassol"
    assert dec["p"]["atv"] == "Natação e futebol"


def test_first_consultation_registration_and_response_roundtrip():
    res = run_node_json(
        """
        const linkPayload = {
          v: "2",
          e: "pediatria",
          c: "Clínica Crescer",
          m: "Dra. Júlia",
          w: "5511999999999",
          em: "contato@crescer.com",
          md: "1",
          dt: "16/12/2026",
          p: { id: "", n: "", sx: "", dn: "", end: "", esc: "", atv: "" },
          q: []
        };

        const patientReg = {
          id: "",
          n: "Helena Souza Martins",
          sx: "F",
          dn: "10/04/2020",
          end: "Rua Harmonia, 310 — São Paulo/SP",
          esc: "Colégio Girassol (1º ano)",
          atv: "Ballet e natação"
        };

        const responses = [
          { i: "queixa", l: "Queixa principal", a: "", v: "Primeira consulta de puericultura", st: "novo" },
          { i: "alergias", l: "Alergias", a: "", v: "Dipirona", st: "novo" }
        ];

        const built = LinkCodec.buildResponseMessage(linkPayload, responses, "Pediatria", patientReg);
        const parsed = LinkCodec.parseResponseMessage("Olá! Segue:\\n" + built.text);
        return { built, parsed };
        """
    )

    text = res["built"]["text"]
    assert "===TRIAGEM_INICIO===" in text
    assert "===TRIAGEM_FIM===" in text
    assert "Helena Souza Martins" in text
    assert "Colégio Girassol (1º ano)" in text
    assert "Ballet e natação" in text

    parsed = res["parsed"]
    assert parsed["md"] == "1"
    assert parsed["p"]["n"] == "Helena Souza Martins"
    assert parsed["p"]["dn"] == "10/04/2020"
    assert parsed["p"]["end"] == "Rua Harmonia, 310 — São Paulo/SP"
    assert parsed["p"]["esc"] == "Colégio Girassol (1º ano)"
    assert parsed["p"]["atv"] == "Ballet e natação"
    assert len(parsed["r"]) == 2


def test_triage_json_roundtrip_privacy_and_return_merge_with_new_questions():
    res = run_node_json(
        """
        const linkPayload = {
          v: "2",
          e: "pediatria",
          c: "Clínica Crescer",
          m: "Dra. Júlia",
          w: "5511999999999",
          em: "recepcao@crescer.com",
          md: "1",
          dt: "16/12/2026",
          p: { id: "", n: "", sx: "", dn: "", end: "", esc: "", atv: "" },
          q: []
        };
        const reg = {
          n: "Lucas Mendes Oliveira",
          dn: "18/07/2021",
          end: "Rua Bela Cintra, 430",
          esc: "Escola Girassol",
          atv: "Natação e futebol"
        };
        const answers = [
          { id: "queixa", secao: "base", pergunta: "Queixa", tipo: "textarea", opcoes: [], valorAnterior: "", valorAtual: "Tosse seca", status: "novo" },
          { id: "ped_febre", secao: "especifica", pergunta: "Teve febre?", tipo: "radio", opcoes: ["Não", "Sim"], valorAnterior: "", valorAtual: "Não", status: "novo", regraRisco: { nivel: "alto", orientacaoManejo: "SECRETO" } }
        ];

        const triageJson = LinkCodec.buildTriageJsonPayload(linkPayload, answers, "Pediatria", reg);
        const serialized = JSON.stringify(triageJson);
        const validated = LinkCodec.parseAndValidateTriageJson(serialized, ["pediatria", "clinica_geral"]);
        const filename = LinkCodec.buildTriageJsonFilename(validated.paciente.nome, validated.dataEnvio);

        // Mesclagem no Retorno com uma pergunta nova criada pelo médico no editor
        const specialty = {
          id: "pediatria",
          nome: "Pediatria",
          clinicaFicticia: "Clínica Crescer",
          medicoFicticio: "Dra. Júlia",
          perguntasEspecificas: []
        };
        const spState = {
          perguntasConfig: [
            { id: "ped_febre", label: "Teve febre?", tipo: "radio", opcoes: ["Não", "Sim"], regraRisco: { gatilhos: ["Sim"], nivel: "alto", orientacaoManejo: "SECRETO" } },
            { id: "custom_nova", label: "Nova pergunta do médico", tipo: "text", opcoes: [] }
          ]
        };
        const returnPayload = LinkCodec.buildReturnPayloadFromTriageJson(validated, specialty, spState, { whatsapp: "5511999999999", email: "a@b.com" });
        const returnLink = LinkCodec.buildPatientLink("https://bens2i.com/medico_demo/paciente.html", returnPayload);
        const decodedReturn = LinkCodec.decodeLinkPayload(returnLink);

        let invalidRejected = false;
        try {
          LinkCodec.parseAndValidateTriageJson('{"tipoArquivo":"outro"}', ["pediatria"]);
        } catch (e) {
          invalidRejected = true;
        }

        return { serialized, validated, filename, decodedReturn, invalidRejected };
        """
    )

    assert "regraRisco" not in res["serialized"]
    assert "orientacaoManejo" not in res["serialized"]
    assert res["validated"]["tipoArquivo"] == "triagem_paciente"
    assert res["validated"]["schemaVersion"] == "1.0"
    assert res["filename"] == "triagem_lucas_mendes_oliveira_16-12-2026.json"
    assert res["invalidRejected"] is True

    dec = res["decodedReturn"]
    assert dec["md"] == "r"
    assert dec["p"]["n"] == "Lucas Mendes Oliveira"
    by_id = {q["i"]: q for q in dec["q"]}
    assert by_id["queixa"]["a"] == "Tosse seca"
    assert by_id["ped_febre"]["a"] == "Não"
    assert by_id["custom_nova"]["a"] == ""

