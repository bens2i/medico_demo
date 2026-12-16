import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPECIALTIES_JS = ROOT / "js" / "data" / "specialties.js"

EXPECTED_IDS = [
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

DATE_RE = re.compile(r"^\d{2}/\d{2}/\d{4}$")


def load_specialties():
    raw = SPECIALTIES_JS.read_text(encoding="utf-8").strip()
    prefix = "window.SPECIALTIES_DATA ="
    assert raw.startswith(prefix)
    payload = raw[len(prefix):].strip()
    if payload.endswith(";"):
        payload = payload[:-1].strip()
    return json.loads(payload)


def test_exact_14_specialty_ids():
    data = load_specialties()
    ids = [item["id"] for item in data]
    assert len(ids) == 14, f"Esperado 14 especialidades, encontrado {len(ids)}"
    assert set(ids) == set(EXPECTED_IDS), (
        f"IDs divergentes. Faltando: {set(EXPECTED_IDS) - set(ids)}, "
        f"Extras: {set(ids) - set(EXPECTED_IDS)}"
    )


def test_specialty_required_fields_and_minimums():
    data = load_specialties()
    for sp in data:
        sid = sp["id"]
        for key in ("nome", "clinicaFicticia", "medicoFicticio", "crmFicticio"):
            assert isinstance(sp.get(key), str) and sp[key].strip(), f"{sid}: campo '{key}' vazio"

        pac = sp["paciente"]
        assert pac["nome"].strip() and pac["idade"].strip(), f"{sid}: dados do paciente vazios"
        assert DATE_RE.match(pac["ultimaConsulta"]), f"{sid}: ultimaConsulta inválida"

        pacientes = sp.get("pacientes")
        assert isinstance(pacientes, list) and len(pacientes) >= 3, (
            f"{sid}: mínimo 3 pacientes fictícios em 'pacientes'"
        )
        pac_ids = set()
        for p_item in pacientes:
            assert p_item["id"].strip() and p_item["id"] not in pac_ids, f"{sid}: id de paciente inválido/duplicado"
            pac_ids.add(p_item["id"])
            assert p_item["nome"].strip(), f"{sid}: paciente sem nome"
            assert p_item["sexo"] in ("M", "F"), f"{sid}: sexo inválido para {p_item['id']}"
            assert DATE_RE.match(p_item["dataNascimento"]), f"{sid}: dataNascimento inválida para {p_item['id']}"
            assert p_item["endereco"].strip(), f"{sid}: endereço vazio para {p_item['id']}"
            assert p_item["escolaOuOcupacao"].strip(), f"{sid}: escolaOuOcupacao vazio para {p_item['id']}"
            assert p_item["atividades"].strip(), f"{sid}: atividades vazio para {p_item['id']}"
            assert DATE_RE.match(p_item["ultimaConsulta"]), f"{sid}: ultimaConsulta inválida para {p_item['id']}"
            resp_ant = p_item.get("respostasAnteriores")
            assert isinstance(resp_ant, dict), f"{sid}: respostasAnteriores ausente para {p_item['id']}"
            assert resp_ant["queixaAnterior"].strip(), f"{sid}: queixaAnterior vazia para {p_item['id']}"
            for list_key in ("medicamentos", "alergias", "condicoesCronicas"):
                assert isinstance(resp_ant[list_key], list), f"{sid}: {list_key} deve ser lista em {p_item['id']}"
            assert isinstance(resp_ant.get("especificas"), dict), f"{sid}: especificas deve ser dict em {p_item['id']}"

        tri = sp["triagemBaseAnterior"]
        assert tri["queixaAnterior"].strip(), f"{sid}: queixaAnterior vazia"
        for list_key in ("medicamentos", "alergias", "condicoesCronicas"):
            assert isinstance(tri[list_key], list), f"{sid}: {list_key} deve ser lista"

        perguntas = sp["perguntasEspecificas"]
        assert len(perguntas) >= 4, f"{sid}: mínimo 4 perguntasEspecificas"
        risk_count = 0
        for p in perguntas:
            assert p["id"].strip() and p["label"].strip(), f"{sid}: pergunta sem id/label"
            assert p["tipo"] in ("text", "textarea", "select", "radio"), f"{sid}: tipo inválido"
            if p["tipo"] in ("select", "radio"):
                assert isinstance(p.get("opcoes"), list) and len(p["opcoes"]) >= 2, (
                    f"{sid}: pergunta {p['id']} exige opcoes"
                )
            assert isinstance(p["respostaAnterior"], str), f"{sid}: respostaAnterior deve ser string"
            regra = p.get("regraRisco")
            if regra:
                risk_count += 1
                assert isinstance(regra["gatilhos"], list) and len(regra["gatilhos"]) >= 1
                assert regra["nivel"] in ("alto", "moderado")
                assert regra["orientacaoManejo"].strip()
        assert risk_count >= 2, f"{sid}: mínimo 2 perguntas com regraRisco ativa"

        exames = sp["examesIniciais"]
        datas = exames["datas"]
        assert len(datas) >= 2, f"{sid}: mínimo 2 datas em examesIniciais"
        for d in datas:
            assert DATE_RE.match(d), f"{sid}: data de exame inválida: {d}"

        bio_ids = set()
        biomarcadores = exames["biomarcadores"]
        assert len(biomarcadores) >= 3, f"{sid}: mínimo 3 biomarcadores"
        for b in biomarcadores:
            bio_ids.add(b["id"])
            assert b["nome"].strip() and b["unidade"].strip()
            assert b["refMin"] < b["refMax"], f"{sid}/{b['id']}: refMin deve ser < refMax"
            assert len(b["valores"]) == len(datas), f"{sid}/{b['id']}: len(valores) != len(datas)"

        laudo = exames["laudoSimulado"]
        assert DATE_RE.match(laudo["data"]), f"{sid}: data de laudoSimulado inválida"
        assert laudo["laboratorio"].strip()
        assert len(laudo["resultados"]) >= 1
        for res in laudo["resultados"]:
            assert res["biomarcadorId"] in bio_ids, f"{sid}: biomarcadorId desconhecido no laudo"
            assert isinstance(res["valor"], (int, float))

        metricas = sp["metricasHistorico"]
        assert len(metricas) >= 2, f"{sid}: mínimo 2 metricasHistorico"
        for m in metricas:
            assert m["nome"].strip() and m["unidade"].strip()
            assert len(m["serie"]) >= 2
            for pt in m["serie"]:
                assert DATE_RE.match(pt["data"]), f"{sid}: data de métrica inválida"
                assert pt["valor"] is not None and str(pt["valor"]).strip() != ""

        kits = sp["kitsPosConsulta"]
        assert len(kits) >= 3, f"{sid}: mínimo 3 kitsPosConsulta"
        for k in kits:
            assert k["id"].strip() and k["titulo"].strip() and k["textoOrientacao"].strip()

        hist = sp["historicoInicial"]
        assert len(hist) >= 3, f"{sid}: mínimo 3 eventos em historicoInicial"
        for h in hist:
            assert DATE_RE.match(h["data"]), f"{sid}: data de histórico inválida"
            assert h["tipo"] in ("Consulta", "Retorno", "Kit Enviado")
            assert h["resumo"].strip()
            assert isinstance(h["destaques"], list) and len(h["destaques"]) >= 1
