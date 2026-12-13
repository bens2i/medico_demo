/* csvCodec.js — Serializador e parser puro de CSV (UTF-8 BOM, separador ';', RFC-4180) */
(function (global) {
  "use strict";

  var BOM = "\uFEFF";
  var SEPARATOR = ";";
  var HEADER_COLUMNS = [
    "tipo_linha",
    "id",
    "secao",
    "pergunta",
    "tipo_campo",
    "opcoes",
    "resposta_anterior",
    "resposta_atual",
    "status_diff",
    "regra_risco_gatilhos",
    "regra_risco_nivel",
    "regra_risco_manejo"
  ];

  var META_KEYS = [
    "schema_version",
    "especialidade_id",
    "especialidade_nome",
    "clinica_nome",
    "medico_nome",
    "paciente_nome",
    "paciente_idade",
    "modo",
    "data_referencia"
  ];

  function escapeField(value) {
    var str = value === null || value === undefined ? "" : String(value);
    if (
      str.indexOf(SEPARATOR) !== -1 ||
      str.indexOf('"') !== -1 ||
      str.indexOf("\n") !== -1 ||
      str.indexOf("\r") !== -1
    ) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function joinRow(fields) {
    var out = [];
    for (var i = 0; i < fields.length; i++) {
      out.push(escapeField(fields[i]));
    }
    return out.join(SEPARATOR);
  }

  function parseCsvRows(csvText) {
    var text = String(csvText || "");
    if (text.charCodeAt(0) === 0xFEFF) {
      text = text.slice(1);
    }

    var rows = [];
    var row = [];
    var field = "";
    var inQuotes = false;

    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var next = i + 1 < text.length ? text.charAt(i + 1) : "";

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === SEPARATOR) {
          row.push(field);
          field = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    // Remove linhas completamente vazias no final
    return rows.filter(function (r) {
      return r.some(function (cell) {
        return String(cell || "").trim() !== "";
      });
    });
  }

  function getTodayBR() {
    var d = new Date();
    var dd = String(d.getDate()).padStart(2, "0");
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var yyyy = d.getFullYear();
    return dd + "/" + mm + "/" + yyyy;
  }

  function serializeTriagem(payload) {
    var meta = (payload && payload.meta) || {};
    var perguntas = (payload && Array.isArray(payload.perguntas)) ? payload.perguntas : [];
    var lines = [];

    lines.push(joinRow(HEADER_COLUMNS));

    for (var m = 0; m < META_KEYS.length; m++) {
      var key = META_KEYS[m];
      var val = meta[key];
      if (key === "schema_version" && !val) val = "1.0";
      if (key === "data_referencia" && !val) val = getTodayBR();
      if (key === "modo" && !val) val = "primeira_consulta";
      lines.push(joinRow([
        "META",
        key,
        "",
        "",
        "",
        "",
        "",
        val === undefined || val === null ? "" : String(val),
        "",
        "",
        "",
        ""
      ]));
    }

    for (var i = 0; i < perguntas.length; i++) {
      var p = perguntas[i];
      var opcoesStr = Array.isArray(p.opcoes) ? p.opcoes.join("|") : String(p.opcoes || "");
      var gatilhosStr = "";
      var nivelStr = "";
      var manejoStr = "";

      if (p.regraRisco) {
        gatilhosStr = Array.isArray(p.regraRisco.gatilhos)
          ? p.regraRisco.gatilhos.join("|")
          : String(p.regraRisco.gatilhos || "");
        nivelStr = p.regraRisco.nivel || "";
        manejoStr = p.regraRisco.orientacaoManejo || "";
      }

      lines.push(joinRow([
        "PERGUNTA",
        p.id || ("q_" + (i + 1)),
        p.secao || "especifica",
        p.pergunta || p.label || "",
        p.tipo_campo || p.tipo || "text",
        opcoesStr,
        p.resposta_anterior === undefined || p.resposta_anterior === null ? "" : String(p.resposta_anterior),
        p.resposta_atual === undefined || p.resposta_atual === null ? "" : String(p.resposta_atual),
        p.status_diff || "pendente",
        gatilhosStr,
        nivelStr,
        manejoStr
      ]));
    }

    return BOM + lines.join("\r\n");
  }

  function parseTriagem(csvText) {
    var rows = parseCsvRows(csvText);
    if (rows.length < 2) {
      throw new Error("Arquivo CSV vazio ou incompleto.");
    }

    var header = rows[0].map(function (c) { return String(c || "").trim(); });
    for (var h = 0; h < HEADER_COLUMNS.length; h++) {
      if (header[h] !== HEADER_COLUMNS[h]) {
        throw new Error(
          "Cabeçalho CSV inválido na coluna " + (h + 1) +
          ": esperado '" + HEADER_COLUMNS[h] + "', encontrado '" + (header[h] || "") + "'."
        );
      }
    }

    var meta = {
      schema_version: "1.0",
      especialidade_id: "",
      especialidade_nome: "",
      clinica_nome: "",
      medico_nome: "",
      paciente_nome: "",
      paciente_idade: "",
      modo: "primeira_consulta",
      data_referencia: ""
    };
    var perguntas = [];

    for (var i = 1; i < rows.length; i++) {
      var r = rows[i];
      var tipoLinha = String(r[0] || "").trim().toUpperCase();
      var id = String(r[1] || "").trim();

      if (tipoLinha === "META") {
        if (id) {
          meta[id] = r[7] !== undefined ? String(r[7]) : "";
        }
      } else if (tipoLinha === "PERGUNTA") {
        var opcoesRaw = String(r[5] || "");
        var opcoes = opcoesRaw
          ? opcoesRaw.split("|").map(function (o) { return o.trim(); }).filter(Boolean)
          : [];

        var gatilhosRaw = String(r[9] || "");
        var gatilhos = gatilhosRaw
          ? gatilhosRaw.split("|").map(function (g) { return g.trim(); }).filter(Boolean)
          : [];
        var nivel = String(r[10] || "").trim();
        var manejo = String(r[11] || "").trim();

        var regraRisco = gatilhos.length > 0
          ? {
              gatilhos: gatilhos,
              nivel: nivel === "alto" ? "alto" : "moderado",
              orientacaoManejo: manejo || "Avaliar ponto de atenção durante a consulta."
            }
          : null;

        perguntas.push({
          id: id || ("q_" + perguntas.length),
          secao: String(r[2] || "especifica").trim(),
          pergunta: String(r[3] || ""),
          tipo_campo: String(r[4] || "text").trim(),
          opcoes: opcoes,
          resposta_anterior: r[6] !== undefined ? String(r[6]) : "",
          resposta_atual: r[7] !== undefined ? String(r[7]) : "",
          status_diff: String(r[8] || "pendente").trim(),
          regraRisco: regraRisco
        });
      }
    }

    return {
      meta: meta,
      perguntas: perguntas
    };
  }

  function buildTriagemPayloadFromState(specialty, spState, modoCsv) {
    var isRetorno = modoCsv === "retorno";
    var tri = (spState && spState.triagemAtual) || {};
    var base = (specialty && specialty.triagemBaseAnterior) || {};
    var perguntasConfig = (spState && Array.isArray(spState.perguntasConfig))
      ? spState.perguntasConfig
      : (specialty && specialty.perguntasEspecificas) || [];

    var meta = {
      schema_version: "1.0",
      especialidade_id: specialty.id,
      especialidade_nome: specialty.nome,
      clinica_nome: specialty.clinicaFicticia,
      medico_nome: specialty.medicoFicticio,
      paciente_nome: specialty.paciente.nome,
      paciente_idade: specialty.paciente.idade,
      modo: isRetorno ? "retorno" : "primeira_consulta",
      data_referencia: getTodayBR()
    };

    var baseDefs = [
      {
        id: "queixa",
        pergunta: "Motivo principal / Queixa atual",
        tipo_campo: "textarea",
        val: tri.queixaAtual !== undefined ? tri.queixaAtual : (base.queixaAnterior || "")
      },
      {
        id: "medicamentos",
        pergunta: "Medicamentos em uso contínuo (um por linha)",
        tipo_campo: "list",
        val: Array.isArray(tri.medicamentos) ? tri.medicamentos.join("\n") : (base.medicamentos || []).join("\n")
      },
      {
        id: "alergias",
        pergunta: "Alergias conhecidas (um por linha)",
        tipo_campo: "list",
        val: Array.isArray(tri.alergias) ? tri.alergias.join("\n") : (base.alergias || []).join("\n")
      },
      {
        id: "condicoesCronicas",
        pergunta: "Condições crônicas / Diagnósticos prévios (um por linha)",
        tipo_campo: "list",
        val: Array.isArray(tri.condicoesCronicas) ? tri.condicoesCronicas.join("\n") : (base.condicoesCronicas || []).join("\n")
      }
    ];

    var perguntas = [];
    for (var b = 0; b < baseDefs.length; b++) {
      var bd = baseDefs[b];
      var antBase = isRetorno ? String(bd.val || "") : "";
      perguntas.push({
        id: bd.id,
        secao: "base",
        pergunta: bd.pergunta,
        tipo_campo: bd.tipo_campo,
        opcoes: [],
        resposta_anterior: antBase,
        resposta_atual: isRetorno ? antBase : "",
        status_diff: isRetorno ? (antBase ? "inalterado" : "pendente") : "pendente",
        regraRisco: null
      });
    }

    var respostasEsp = tri.respostasEspecificas || {};
    for (var i = 0; i < perguntasConfig.length; i++) {
      var p = perguntasConfig[i];
      var prevVal = "";
      if (isRetorno) {
        if (respostasEsp[p.id] !== undefined && respostasEsp[p.id] !== null && String(respostasEsp[p.id]).trim() !== "") {
          prevVal = String(respostasEsp[p.id]);
        } else if (p.respostaAnterior) {
          prevVal = String(p.respostaAnterior);
        }
      }
      perguntas.push({
        id: p.id,
        secao: "especifica",
        pergunta: p.label || p.pergunta || "",
        tipo_campo: p.tipo || p.tipo_campo || "text",
        opcoes: Array.isArray(p.opcoes) ? p.opcoes.slice() : [],
        resposta_anterior: prevVal,
        resposta_atual: isRetorno ? prevVal : "",
        status_diff: isRetorno ? (prevVal ? "inalterado" : "pendente") : "pendente",
        regraRisco: p.regraRisco || null
      });
    }

    return {
      meta: meta,
      perguntas: perguntas
    };
  }

  function downloadCsv(filename, csvContent) {
    var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  global.CsvCodec = {
    BOM: BOM,
    SEPARATOR: SEPARATOR,
    HEADER_COLUMNS: HEADER_COLUMNS,
    META_KEYS: META_KEYS,
    escapeField: escapeField,
    parseCsvRows: parseCsvRows,
    serializeTriagem: serializeTriagem,
    parseTriagem: parseTriagem,
    buildTriagemPayloadFromState: buildTriagemPayloadFromState,
    downloadCsv: downloadCsv
  };
})(typeof window !== "undefined" ? window : globalThis);
