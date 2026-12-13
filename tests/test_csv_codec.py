import json
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
CSV_CODEC_JS = ROOT / "js" / "csvCodec.js"

NODE_BIN = shutil.which("node")


def run_node_json(js_snippet: str):
    assert NODE_BIN is not None, "Node.js é necessário para executar testes round-trip de csvCodec.js"
    script = f"""
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync({json.dumps(str(CSV_CODEC_JS))}, 'utf8');
const sandbox = {{ window: {{}} }};
sandbox.globalThis = sandbox.window;
vm.runInNewContext(code, sandbox);
const CsvCodec = sandbox.window.CsvCodec;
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


def test_csv_codec_file_exists_and_exports_contract():
    content = CSV_CODEC_JS.read_text(encoding="utf-8")
    assert "global.CsvCodec" in content
    assert "serializeTriagem" in content
    assert "parseTriagem" in content
    assert "buildTriagemPayloadFromState" in content
    assert "\\uFEFF" in content


def test_csv_roundtrip_special_chars_and_custom_questions():
    res = run_node_json(
        """
        const payload = {
          meta: {
            schema_version: "1.0",
            especialidade_id: "cardiologia",
            especialidade_nome: "Cardiologia",
            clinica_nome: "Clínica Coração; São Paulo",
            medico_nome: "Dr. João \\"Cardio\\" Silva",
            paciente_nome: "Maria José Conceição",
            paciente_idade: "62 anos",
            modo: "retorno",
            data_referencia: "13/12/2026"
          },
          perguntas: [
            {
              id: "queixa",
              secao: "base",
              pergunta: "Queixa principal; detalhes",
              tipo_campo: "textarea",
              opcoes: [],
              resposta_anterior: "Cansaço leve\\nSubindo escadas",
              resposta_atual: "Falta de ar; \\"aperto no peito\\"\\nHá 3 dias",
              status_diff: "alterado",
              regraRisco: null
            },
            {
              id: "custom_q1",
              secao: "especifica",
              pergunta: "Teve dor torácica aos esforços?",
              tipo_campo: "radio",
              opcoes: ["Não", "Sim, leve", "Sim, intensa"],
              resposta_anterior: "",
              resposta_atual: "Sim, intensa",
              status_diff: "adicionado",
              regraRisco: {
                gatilhos: ["Sim, intensa", "aperto"],
                nivel: "alto",
                orientacaoManejo: "Priorizar ECG; avaliar urgência."
              }
            }
          ]
        };

        const csv = CsvCodec.serializeTriagem(payload);
        const parsed = CsvCodec.parseTriagem(csv);
        return {
          hasBom: csv.charCodeAt(0) === 0xFEFF,
          firstLine: csv.slice(1).split(/\\r?\\n/)[0],
          parsed
        };
        """
    )

    assert res["hasBom"] is True
    assert res["firstLine"] == (
        "tipo_linha;id;secao;pergunta;tipo_campo;opcoes;resposta_anterior;"
        "resposta_atual;status_diff;regra_risco_gatilhos;regra_risco_nivel;regra_risco_manejo"
    )
    meta = res["parsed"]["meta"]
    assert meta["especialidade_id"] == "cardiologia"
    assert meta["clinica_nome"] == "Clínica Coração; São Paulo"
    assert meta["medico_nome"] == 'Dr. João "Cardio" Silva'
    assert meta["modo"] == "retorno"

    perguntas = res["parsed"]["perguntas"]
    assert len(perguntas) == 2
    assert perguntas[0]["resposta_anterior"] == "Cansaço leve\nSubindo escadas"
    assert perguntas[0]["resposta_atual"] == 'Falta de ar; "aperto no peito"\nHá 3 dias'
    assert perguntas[1]["id"] == "custom_q1"
    assert perguntas[1]["opcoes"] == ["Não", "Sim, leve", "Sim, intensa"]
    assert perguntas[1]["regraRisco"]["nivel"] == "alto"
    assert perguntas[1]["regraRisco"]["gatilhos"] == ["Sim, intensa", "aperto"]


def test_csv_build_payload_primeira_vs_retorno():
    res = run_node_json(
        """
        const specialty = {
          id: "clinica_geral",
          nome: "Clínica Geral",
          clinicaFicticia: "Clínica Vida",
          medicoFicticio: "Dra. Ana",
          paciente: { nome: "Carlos", idade: "45 anos" },
          triagemBaseAnterior: {
            queixaAnterior: "Check-up",
            medicamentos: ["Losartana 50mg"],
            alergias: ["Dipirona"],
            condicoesCronicas: ["Hipertensão"]
          },
          perguntasEspecificas: []
        };
        const spState = {
          perguntasConfig: [
            { id: "p1", label: "Qualidade do sono", tipo: "select", opcoes: ["Boa", "Ruim"], respostaAnterior: "Boa" },
            { id: "p_nova", label: "Pergunta nova do médico", tipo: "text", opcoes: [], respostaAnterior: "" }
          ],
          triagemAtual: {
            queixaAtual: "Check-up anual",
            medicamentos: ["Losartana 50mg"],
            alergias: ["Dipirona"],
            condicoesCronicas: ["Hipertensão"],
            respostasEspecificas: { p1: "Ruim" }
          }
        };

        const pPrimeira = CsvCodec.buildTriagemPayloadFromState(specialty, spState, "primeira_consulta");
        const pRetorno = CsvCodec.buildTriagemPayloadFromState(specialty, spState, "retorno");
        return { pPrimeira, pRetorno };
        """
    )

    # 1a consulta: respostas anteriores e atuais vazias
    assert res["pPrimeira"]["meta"]["modo"] == "primeira_consulta"
    for q in res["pPrimeira"]["perguntas"]:
        assert q["resposta_anterior"] == ""
        assert q["resposta_atual"] == ""
        assert q["status_diff"] == "pendente"

    # Retorno: carrega resposta consolidada, mas pergunta nova fica vazia/pendente
    assert res["pRetorno"]["meta"]["modo"] == "retorno"
    by_id = {q["id"]: q for q in res["pRetorno"]["perguntas"]}
    assert by_id["queixa"]["resposta_anterior"] == "Check-up anual"
    assert by_id["p1"]["resposta_anterior"] == "Ruim"
    assert by_id["p1"]["status_diff"] == "inalterado"
    assert by_id["p_nova"]["resposta_anterior"] == ""
    assert by_id["p_nova"]["status_diff"] == "pendente"
