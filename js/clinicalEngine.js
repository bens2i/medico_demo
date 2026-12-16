/* clinicalEngine.js — Motor puro: Diff Clínico + Regras de Risco + status de exames */
(function (global) {
  "use strict";

  function normalizeText(str) {
    return String(str || "")
      .trim()
      .toLowerCase();
  }

  function calculateAgeText(dataNascimentoBR, fallbackIdade) {
    var m = String(dataNascimentoBR || "").trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return fallbackIdade || "Idade não informada";
    var dd = parseInt(m[1], 10);
    var mm = parseInt(m[2], 10) - 1;
    var yyyy = parseInt(m[3], 10);
    var birth = new Date(yyyy, mm, dd);
    if (isNaN(birth.getTime())) return fallbackIdade || "Idade não informada";

    var now = new Date();
    var years = now.getFullYear() - birth.getFullYear();
    var months = now.getMonth() - birth.getMonth();
    if (now.getDate() < birth.getDate()) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    if (years < 0) return fallbackIdade || "0 anos";
    if (years === 0) {
      return months + (months === 1 ? " mês" : " meses");
    }
    if (years < 12 && months > 0) {
      return years + (years === 1 ? " ano" : " anos") + " e " + months + (months === 1 ? " mês" : " meses");
    }
    return years + (years === 1 ? " ano" : " anos");
  }

  function isNoAllergyText(item) {
    var n = normalizeText(item);
    return !n || n === "nenhuma" || n === "nenhuma conhecida" || n === "não" || n === "nao" || n === "sem alergias";
  }

  function diffStringArrays(prevArr, currArr) {
    var prev = (prevArr || []).map(function (s) { return String(s || "").trim(); }).filter(Boolean);
    var curr = (currArr || []).map(function (s) { return String(s || "").trim(); }).filter(Boolean);

    var prevNorm = prev.map(normalizeText);
    var currNorm = curr.map(normalizeText);

    var adicionados = [];
    var removidos = [];
    var inalterados = [];

    for (var i = 0; i < curr.length; i++) {
      if (prevNorm.indexOf(currNorm[i]) === -1) {
        adicionados.push(curr[i]);
      } else {
        inalterados.push(curr[i]);
      }
    }

    for (var j = 0; j < prev.length; j++) {
      if (currNorm.indexOf(prevNorm[j]) === -1) {
        removidos.push(prev[j]);
      }
    }

    var status = (adicionados.length > 0 || removidos.length > 0) ? "alterado" : "inalterado";
    return {
      status: status,
      adicionados: adicionados,
      removidos: removidos,
      inalterados: inalterados
    };
  }

  function evaluateRisks(specialty, triagemAtual, perguntasOverride) {
    var risks = [];
    if (!specialty || !triagemAtual) return risks;

    // 1. Alergias preenchidas disparam alerta de segurança
    var alergiasAtivas = (triagemAtual.alergias || []).filter(function (a) {
      return !isNoAllergyText(a);
    });
    if (alergiasAtivas.length > 0) {
      risks.push({
        id: "risk_alergias",
        sourceKey: "alergias",
        label: "Alergias registradas",
        resposta: alergiasAtivas.join(", "),
        nivel: "alto",
        orientacaoManejo: "Confirmar alergias antes de prescrever medicações, contrastes ou materiais."
      });
    }

    // 2. Regras de risco das perguntas específicas (suporta perguntas personalizadas do médico)
    var perguntas = Array.isArray(perguntasOverride) ? perguntasOverride : (specialty.perguntasEspecificas || []);
    var respostas = triagemAtual.respostasEspecificas || {};

    for (var i = 0; i < perguntas.length; i++) {
      var p = perguntas[i];
      if (!p.regraRisco || !Array.isArray(p.regraRisco.gatilhos)) continue;

      var respostaAtual = String(respostas[p.id] || "");
      var respNorm = normalizeText(respostaAtual);
      if (!respNorm) continue;

      var triggered = false;
      for (var g = 0; g < p.regraRisco.gatilhos.length; g++) {
        var gatilhoNorm = normalizeText(p.regraRisco.gatilhos[g]);
        if (gatilhoNorm && respNorm.indexOf(gatilhoNorm) !== -1) {
          triggered = true;
          break;
        }
      }

      if (triggered) {
        risks.push({
          id: "risk_" + p.id,
          sourceKey: p.id,
          label: p.label,
          resposta: respostaAtual,
          nivel: p.regraRisco.nivel === "alto" ? "alto" : "moderado",
          orientacaoManejo: p.regraRisco.orientacaoManejo
        });
      }
    }

    // Ordena: alto primeiro, depois moderado
    risks.sort(function (a, b) {
      if (a.nivel === b.nivel) return 0;
      return a.nivel === "alto" ? -1 : 1;
    });

    return risks;
  }

  function computeClinicalDiff(specialty, triagemAtual, modoTriagem, options) {
    var opts = options || {};
    var result = {
      modoTriagem: modoTriagem || "retorno",
      changedKeys: {},
      changesList: [],
      keptList: []
    };

    if (!specialty || !triagemAtual) return result;
    var base = opts.baseAnterior || specialty.triagemBaseAnterior;

    // Dados cadastrais / rotina (Escola/Ocupação, Atividades, Endereço)
    var cadAnt = (base && base.dadosCadastrais) || {};
    var cadAtu = (triagemAtual && triagemAtual.dadosCadastrais) || {};
    var cadFields = [
      { key: "escolaOuOcupacao", label: "Escola / Ocupação" },
      { key: "atividades", label: "Atividades que pratica" },
      { key: "endereco", label: "Endereço" }
    ];
    for (var cf = 0; cf < cadFields.length; cf++) {
      var f = cadFields[cf];
      var antCad = String(cadAnt[f.key] || "").trim();
      var atuCad = String(cadAtu[f.key] || "").trim();
      if (modoTriagem === "retorno" && antCad && atuCad && normalizeText(antCad) !== normalizeText(atuCad)) {
        result.changedKeys[f.key] = true;
        result.changesList.push({
          sourceKey: f.key,
          campo: f.label,
          tipo: "alterado",
          anterior: antCad,
          atual: atuCad
        });
      }
    }

    // Queixa
    var queixaAnt = String(base.queixaAnterior || "").trim();
    var queixaAtu = String(triagemAtual.queixaAtual || "").trim();
    if (modoTriagem === "retorno" && normalizeText(queixaAnt) !== normalizeText(queixaAtu)) {
      result.changedKeys.queixa = true;
      result.changesList.push({
        sourceKey: "queixa",
        campo: "Queixa / Motivo da consulta",
        tipo: "alterado",
        anterior: queixaAnt,
        atual: queixaAtu || "(não informado)"
      });
    } else {
      result.keptList.push({
        sourceKey: "queixa",
        campo: "Queixa / Motivo da consulta",
        valor: queixaAtu || queixaAnt
      });
    }

    // Listas estruturadas
    var listFields = [
      { key: "medicamentos", label: "Medicamentos em uso", prev: base.medicamentos, curr: triagemAtual.medicamentos },
      { key: "alergias", label: "Alergias", prev: base.alergias, curr: triagemAtual.alergias },
      { key: "condicoesCronicas", label: "Condições crônicas", prev: base.condicoesCronicas, curr: triagemAtual.condicoesCronicas }
    ];

    for (var i = 0; i < listFields.length; i++) {
      var lf = listFields[i];
      var d = diffStringArrays(lf.prev, lf.curr);
      if (modoTriagem === "retorno" && d.status === "alterado") {
        result.changedKeys[lf.key] = true;
        if (d.adicionados.length > 0) {
          result.changesList.push({
            sourceKey: lf.key,
            campo: lf.label,
            tipo: "adicionado",
            anterior: (lf.prev || []).join(", ") || "Nenhum",
            atual: d.adicionados.join(", ")
          });
        }
        if (d.removidos.length > 0) {
          result.changesList.push({
            sourceKey: lf.key,
            campo: lf.label,
            tipo: "removido",
            anterior: d.removidos.join(", "),
            atual: "Removido da lista atual"
          });
        }
        if (d.inalterados.length > 0) {
          result.keptList.push({
            sourceKey: lf.key,
            campo: lf.label + " (mantidos)",
            valor: d.inalterados.join(", ")
          });
        }
      } else {
        result.keptList.push({
          sourceKey: lf.key,
          campo: lf.label,
          valor: (lf.curr || []).join(", ") || "Nenhum informado"
        });
      }
    }

    // Perguntas específicas
    var perguntas = Array.isArray(opts.perguntas) ? opts.perguntas : (specialty.perguntasEspecificas || []);
    var respostas = triagemAtual.respostasEspecificas || {};
    for (var q = 0; q < perguntas.length; q++) {
      var p = perguntas[q];
      var prevResp = String(p.respostaAnterior || "").trim();
      var currResp = String(respostas[p.id] || "").trim();
      if (modoTriagem === "retorno" && normalizeText(prevResp) !== normalizeText(currResp)) {
        result.changedKeys[p.id] = true;
        result.changesList.push({
          sourceKey: p.id,
          campo: p.label,
          tipo: "alterado",
          anterior: prevResp || "(vazio)",
          atual: currResp || "(vazio)"
        });
      } else {
        result.keptList.push({
          sourceKey: p.id,
          campo: p.label,
          valor: currResp || prevResp || "(não respondido)"
        });
      }
    }

    return result;
  }

  function evaluateExamValue(value, refMin, refMax, prevValue) {
    var num = Number(value);
    var status = "normal";
    var statusLabel = "Normal";
    if (!isNaN(num)) {
      if (num > refMax) {
        status = "alto";
        statusLabel = "Alto";
      } else if (num < refMin) {
        status = "baixo";
        statusLabel = "Baixo";
      }
    }

    var trend = "";
    if (prevValue !== undefined && prevValue !== null && !isNaN(Number(prevValue)) && !isNaN(num)) {
      var prevNum = Number(prevValue);
      if (num > prevNum) trend = "↑";
      else if (num < prevNum) trend = "↓";
      else trend = "→";
    }

    return {
      status: status,
      statusLabel: statusLabel,
      trend: trend
    };
  }

  function buildProntuarioText(specialty, triagemAtual, modoTriagem, risks, diff) {
    var cad = (triagemAtual && triagemAtual.dadosCadastrais) || specialty.paciente || {};
    var pacNome = cad.nome || specialty.paciente.nome;
    var pacIdade = calculateAgeText(cad.dataNascimento, specialty.paciente.idade);

    var lines = [];
    lines.push("RESUMO DE PRÉ-CONSULTA — " + specialty.nome.toUpperCase());
    lines.push("Paciente: " + pacNome + " (" + pacIdade + (cad.dataNascimento ? " • DN " + cad.dataNascimento : "") + ")");
    if (cad.escolaOuOcupacao) lines.push("Escola / Ocupação: " + cad.escolaOuOcupacao);
    if (cad.atividades) lines.push("Atividades: " + cad.atividades);
    if (cad.endereco) lines.push("Endereço: " + cad.endereco);
    lines.push("Tipo de atendimento: " + (modoTriagem === "retorno" ? "Retorno / Remarcação" : "1ª Consulta (Completa)"));
    lines.push("");

    lines.push("[ALERTAS / PONTOS DE ATENÇÃO]");
    if (!risks || risks.length === 0) {
      lines.push("- Nenhum alerta de risco disparado na triagem atual.");
    } else {
      for (var i = 0; i < risks.length; i++) {
        var r = risks[i];
        var tag = r.nivel === "alto" ? "[RISCO ALTO]" : "[ATENÇÃO]";
        var isChanged = diff && diff.changedKeys && diff.changedKeys[r.sourceKey];
        var combo = isChanged ? tag + " [NOVO/ALTERADO]" : tag;
        lines.push("- " + combo + " " + r.label + ": " + r.resposta + " | Manejo: " + r.orientacaoManejo);
      }
    }
    lines.push("");

    lines.push("[MUDANÇAS DESDE A ÚLTIMA CONSULTA]");
    if (modoTriagem !== "retorno") {
      lines.push("- Atendimento de 1ª consulta (sem comparativo anterior).");
    } else if (!diff || diff.changesList.length === 0) {
      lines.push("- Nenhuma alteração informada em relação à última consulta (" + specialty.paciente.ultimaConsulta + ").");
    } else {
      for (var j = 0; j < diff.changesList.length; j++) {
        var c = diff.changesList[j];
        var tipoTag = "[" + c.tipo.toUpperCase() + "]";
        lines.push("- " + tipoTag + " " + c.campo + ": " + c.atual + " (antes: " + c.anterior + ")");
      }
    }
    lines.push("");

    lines.push("[DADOS MANTIDOS]");
    if (diff && diff.keptList.length > 0) {
      for (var k = 0; k < diff.keptList.length; k++) {
        var m = diff.keptList[k];
        lines.push("- " + m.campo + ": " + m.valor);
      }
    } else {
      lines.push("- Todos os campos foram atualizados nesta consulta.");
    }

    return lines.join("\n");
  }

  global.ClinicalEngine = {
    calculateAgeText: calculateAgeText,
    evaluateRisks: evaluateRisks,
    computeClinicalDiff: computeClinicalDiff,
    evaluateExamValue: evaluateExamValue,
    buildProntuarioText: buildProntuarioText
  };
})(window);
