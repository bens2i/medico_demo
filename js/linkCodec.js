/* linkCodec.js — Token descartável (?t=<token>, 8–12 chars) e sanitização de payload sem regraRisco */
(function (global) {
  "use strict";

  var TOKEN_REGEX = /^[A-Za-z0-9]{8,12}$/;
  var TOKEN_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  var DEFAULT_TOKEN_LENGTH = 10;

  function getTodayBR() {
    var d = new Date();
    var dd = String(d.getDate()).padStart(2, "0");
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var yyyy = d.getFullYear();
    return dd + "/" + mm + "/" + yyyy;
  }

  function sanitizePhone(phone) {
    return String(phone || "").replace(/\D+/g, "");
  }

  function isValidToken(token) {
    return TOKEN_REGEX.test(String(token || "").trim());
  }

  function generateDisposableToken(length) {
    var len = typeof length === "number" && length >= 8 && length <= 12
      ? Math.floor(length)
      : DEFAULT_TOKEN_LENGTH;
    var out = "";
    if (global.crypto && typeof global.crypto.getRandomValues === "function") {
      var bytes = new Uint8Array(len);
      global.crypto.getRandomValues(bytes);
      for (var i = 0; i < len; i++) {
        out += TOKEN_ALPHABET.charAt(bytes[i] % TOKEN_ALPHABET.length);
      }
      return out;
    }
    for (var j = 0; j < len; j++) {
      var idx = Math.floor(Math.random() * TOKEN_ALPHABET.length);
      out += TOKEN_ALPHABET.charAt(idx);
    }
    return out;
  }

  function extractTokenFromUrl(urlOrSearch) {
    var raw = String(urlOrSearch || "").trim();
    if (!raw) return "";
    var query = raw;
    var qIdx = raw.indexOf("?");
    if (qIdx !== -1) {
      query = raw.slice(qIdx + 1);
    }
    var hashIdx = query.indexOf("#");
    if (hashIdx !== -1) {
      query = query.slice(0, hashIdx);
    }
    var parts = query.split("&");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split("=");
      if (kv[0] === "t" && kv.length > 1) {
        var candidate = decodeURIComponent(kv.slice(1).join("=")).trim();
        return isValidToken(candidate) ? candidate : "";
      }
    }
    return "";
  }

  function buildPatientTokenLink(baseUrl, token) {
    var cleanToken = String(token || "").trim();
    if (!isValidToken(cleanToken)) {
      throw new Error("Token inválido: esperado 8 a 12 caracteres alfanuméricos.");
    }
    var base = String(baseUrl || "./paciente.html").split("#")[0].split("?")[0];
    return base + "?t=" + cleanToken;
  }

  function stripRiskMetadata(q) {
    return {
      i: String(q.i || q.id || ""),
      s: q.s === "b" || q.secao === "base" ? "b" : "e",
      l: String(q.l || q.label || q.pergunta || ""),
      t: String(q.t || q.tipo || q.tipo_campo || "text"),
      o: Array.isArray(q.o) ? q.o.slice() : (Array.isArray(q.opcoes) ? q.opcoes.slice() : []),
      a: String(q.a !== undefined ? q.a : (q.respostaAnterior || ""))
    };
  }

  function normalizePatientRegistration(p) {
    var src = p && typeof p === "object" ? p : {};
    return {
      id: String(src.id || ""),
      n: String(src.n !== undefined ? src.n : (src.nome || "")),
      sx: String(src.sx !== undefined ? src.sx : (src.sexo || "")),
      dn: String(src.dn !== undefined ? src.dn : (src.dataNascimento || "")),
      end: String(src.end !== undefined ? src.end : (src.endereco || "")),
      esc: String(src.esc !== undefined ? src.esc : (src.escolaOuOcupacao || "")),
      atv: String(src.atv !== undefined ? src.atv : (src.atividades || ""))
    };
  }

  function sanitizePayload(payload) {
    if (!payload || typeof payload !== "object") {
      throw new Error("Payload de triagem inválido.");
    }
    var safeQuestions = Array.isArray(payload.q) ? payload.q.map(stripRiskMetadata) : [];
    return {
      v: String(payload.v || "2"),
      e: String(payload.e || ""),
      c: String(payload.c || ""),
      m: String(payload.m || ""),
      w: sanitizePhone(payload.w || ""),
      em: String(payload.em || "").trim(),
      md: payload.md === "r" ? "r" : "1",
      dt: String(payload.dt || getTodayBR()),
      p: normalizePatientRegistration(payload.p),
      q: safeQuestions
    };
  }

  function buildLinkPayloadFromState(specialty, spState, modo, clinicConfig, patientOverride) {
    var isRetorno = modo === "retorno" || modo === "r";
    var cfg = clinicConfig || {};
    var triAtual = spState && spState.triagemAtual ? spState.triagemAtual : null;
    var baseAnt = (spState && spState.baseAnterior) || specialty.triagemBaseAnterior || {};
    var perguntasSpec = (spState && Array.isArray(spState.perguntasConfig))
      ? spState.perguntasConfig
      : (specialty.perguntasEspecificas || []);

    var activePatient = patientOverride || (Array.isArray(specialty.pacientes) && specialty.pacientes[0]) || specialty.paciente || {};
    var pacResp = patientOverride && patientOverride.respostasAnteriores ? patientOverride.respostasAnteriores : null;

    function prevList(arrAtual, arrBase, arrPac) {
      if (!isRetorno) return "";
      if (Array.isArray(arrPac)) return arrPac.join("; ");
      var src = Array.isArray(arrAtual) ? arrAtual : (Array.isArray(arrBase) ? arrBase : []);
      return src.join("; ");
    }

    var questions = [
      {
        i: "queixa",
        s: "b",
        l: "Queixa principal / Motivo da consulta",
        t: "textarea",
        o: [],
        a: isRetorno
          ? String(pacResp ? pacResp.queixaAnterior : ((triAtual && triAtual.queixaAtual) || baseAnt.queixaAnterior || ""))
          : ""
      },
      {
        i: "medicamentos",
        s: "b",
        l: "Medicamentos em uso (um por linha ou separados por ponto e vírgula)",
        t: "textarea",
        o: [],
        a: prevList(triAtual && triAtual.medicamentos, baseAnt.medicamentos, pacResp && pacResp.medicamentos)
      },
      {
        i: "alergias",
        s: "b",
        l: "Alergias conhecidas",
        t: "textarea",
        o: [],
        a: prevList(triAtual && triAtual.alergias, baseAnt.alergias, pacResp && pacResp.alergias)
      },
      {
        i: "condicoesCronicas",
        s: "b",
        l: "Condições crônicas / Comorbidades",
        t: "textarea",
        o: [],
        a: prevList(triAtual && triAtual.condicoesCronicas, baseAnt.condicoesCronicas, pacResp && pacResp.condicoesCronicas)
      }
    ];

    for (var i = 0; i < perguntasSpec.length; i++) {
      var p = perguntasSpec[i];
      var respPrev = "";
      if (isRetorno) {
        if (pacResp && pacResp.especificas && pacResp.especificas[p.id] !== undefined) {
          respPrev = String(pacResp.especificas[p.id] || "");
        } else if (triAtual && triAtual.respostasEspecificas && triAtual.respostasEspecificas[p.id] !== undefined) {
          respPrev = String(triAtual.respostasEspecificas[p.id] || "");
        } else {
          respPrev = String(p.respostaAnterior || "");
        }
      }
      questions.push(stripRiskMetadata({
        i: p.id,
        s: "e",
        l: p.label,
        t: p.tipo || "text",
        o: Array.isArray(p.opcoes) ? p.opcoes : [],
        a: respPrev
      }));
    }

    var patientBlock = isRetorno
      ? normalizePatientRegistration(activePatient)
      : { id: "", n: "", sx: "", dn: "", end: "", esc: "", atv: "" };

    return sanitizePayload({
      v: "2",
      e: String(specialty.id || "clinica_geral"),
      c: String(specialty.clinicaFicticia || ""),
      m: String(specialty.medicoFicticio || ""),
      w: sanitizePhone(cfg.whatsapp || ""),
      em: String(cfg.email || "").trim(),
      md: isRetorno ? "r" : "1",
      dt: getTodayBR(),
      p: patientBlock,
      q: questions
    });
  }

  function buildTriagePayload(linkPayload, answersList, specialtyName, patientRegOverride) {
    var isRetorno = linkPayload && (linkPayload.md === "r" || linkPayload.modo === "retorno");
    var reg = normalizePatientRegistration(patientRegOverride || (linkPayload && linkPayload.p));
    var list = Array.isArray(answersList) ? answersList : [];
    var respostas = [];

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var ant = String(item.valorAnterior !== undefined ? item.valorAnterior : (item.a || "")).trim();
      var atu = String(item.valorAtual !== undefined ? item.valorAtual : (item.v || "")).trim();
      var st = item.status || item.st;
      if (!st || (st !== "novo" && st !== "mantido" && st !== "alterado")) {
        if (isRetorno) {
          st = ant.toLowerCase() === atu.toLowerCase() ? "mantido" : "alterado";
        } else {
          st = "novo";
        }
      }
      var secao = (item.secao === "base" || item.s === "b") ? "base" : "especifica";
      var tipo = String(item.tipo || item.t || "text");
      var opcoes = Array.isArray(item.opcoes) ? item.opcoes.slice() : (Array.isArray(item.o) ? item.o.slice() : []);

      // Regra de privacidade clínica: nunca incluir regraRisco nem orientacaoManejo
      respostas.push({
        id: String(item.id || item.i || ""),
        secao: secao,
        pergunta: String(item.pergunta || item.l || ""),
        tipo: tipo,
        opcoes: opcoes,
        valorAnterior: isRetorno ? ant : "",
        valorAtual: atu,
        status: st
      });
    }

    return {
      schemaVersion: "1.0",
      tipoArquivo: "triagem_paciente",
      especialidadeId: String((linkPayload && (linkPayload.e || linkPayload.especialidadeId)) || "clinica_geral"),
      especialidadeNome: String(specialtyName || (linkPayload && linkPayload.especialidadeNome) || ""),
      clinicaNome: String((linkPayload && (linkPayload.c || linkPayload.clinicaNome)) || ""),
      medicoNome: String((linkPayload && (linkPayload.m || linkPayload.medicoNome)) || ""),
      modo: isRetorno ? "retorno" : "primeira_consulta",
      dataEnvio: String((linkPayload && (linkPayload.dt || linkPayload.dataEnvio)) || getTodayBR()),
      paciente: {
        nome: reg.n,
        dataNascimento: reg.dn,
        endereco: reg.end,
        escolaOuOcupacao: reg.esc,
        atividades: reg.atv
      },
      respostas: respostas
    };
  }

  function normalizeTriageFromSheet(record) {
    if (!record || typeof record !== "object") {
      throw new Error("Registro de triagem inválido.");
    }
    var resumo = record.resumo && typeof record.resumo === "object" ? record.resumo : {};
    var pac = resumo.paciente || record.paciente || {};
    var respostas = Array.isArray(resumo.respostas)
      ? resumo.respostas
      : (Array.isArray(record.respostas) ? record.respostas : []);

    return {
      schemaVersion: "1.0",
      tipoArquivo: "triagem_paciente",
      triagemId: String(record.triagemId || ""),
      token: String(record.token || ""),
      especialidadeId: String(record.especialidadeId || "clinica_geral"),
      modo: record.modo === "retorno" ? "retorno" : "primeira_consulta",
      dataEnvio: String(record.criadoEm || record.dataEnvio || getTodayBR()),
      paciente: {
        nome: String(pac.nome || record.pacienteNome || ""),
        dataNascimento: String(pac.dataNascimento || record.pacienteDataNasc || ""),
        endereco: String(pac.endereco || ""),
        escolaOuOcupacao: String(pac.escolaOuOcupacao || ""),
        atividades: String(pac.atividades || "")
      },
      respostas: respostas
    };
  }

  function parseAndValidateTriageJson(rawInput, validSpecialtyIds) {
    var obj;
    if (typeof rawInput === "string") {
      try {
        obj = JSON.parse(rawInput);
      } catch (e) {
        throw new Error("Dados de triagem inválidos ou corrompidos.");
      }
    } else if (rawInput && typeof rawInput === "object") {
      obj = rawInput;
    } else {
      throw new Error("Conteúdo de triagem inválido.");
    }

    if (obj && !obj.tipoArquivo && (obj.resumo || obj.triagemId)) {
      obj = normalizeTriageFromSheet(obj);
    }

    if (!obj || obj.tipoArquivo !== "triagem_paciente") {
      throw new Error('Conteúdo não reconhecido: esperado tipoArquivo "triagem_paciente".');
    }
    if (!obj.especialidadeId || typeof obj.especialidadeId !== "string") {
      throw new Error("Campo especialidadeId ausente ou inválido.");
    }
    if (Array.isArray(validSpecialtyIds) && validSpecialtyIds.length > 0) {
      if (validSpecialtyIds.indexOf(obj.especialidadeId) === -1) {
        throw new Error("Especialidade desconhecida: " + obj.especialidadeId);
      }
    }
    if (!Array.isArray(obj.respostas)) {
      throw new Error("Campo respostas ausente ou inválido.");
    }
    if (!obj.paciente || typeof obj.paciente !== "object") {
      obj.paciente = { nome: "", dataNascimento: "", endereco: "", escolaOuOcupacao: "", atividades: "" };
    }

    return obj;
  }

  function buildReturnPayloadFromTriage(triageRecord, specialty, spState, clinicConfig) {
    var validated = parseAndValidateTriageJson(triageRecord);
    var cfg = clinicConfig || {};
    var respById = {};
    for (var i = 0; i < validated.respostas.length; i++) {
      var r = validated.respostas[i];
      respById[r.id] = r;
    }

    var perguntasSpec = (spState && Array.isArray(spState.perguntasConfig))
      ? spState.perguntasConfig
      : ((specialty && specialty.perguntasEspecificas) || []);

    var baseDefs = [
      { id: "queixa", label: "Queixa principal / Motivo da consulta", tipo: "textarea" },
      { id: "medicamentos", label: "Medicamentos em uso (um por linha ou separados por ponto e vírgula)", tipo: "textarea" },
      { id: "alergias", label: "Alergias conhecidas", tipo: "textarea" },
      { id: "condicoesCronicas", label: "Condições crônicas / Comorbidades", tipo: "textarea" }
    ];

    var questions = [];
    for (var b = 0; b < baseDefs.length; b++) {
      var bd = baseDefs[b];
      var prevB = respById[bd.id] ? String(respById[bd.id].valorAtual || "") : "";
      questions.push({
        i: bd.id,
        s: "b",
        l: bd.label,
        t: bd.tipo,
        o: [],
        a: prevB
      });
    }

    for (var p = 0; p < perguntasSpec.length; p++) {
      var pq = perguntasSpec[p];
      var prevSpec = respById[pq.id] ? String(respById[pq.id].valorAtual || "") : "";
      questions.push(stripRiskMetadata({
        i: pq.id,
        s: "e",
        l: pq.label,
        t: pq.tipo || "text",
        o: Array.isArray(pq.opcoes) ? pq.opcoes : [],
        a: prevSpec
      }));
    }

    var pac = validated.paciente || {};
    return sanitizePayload({
      v: "2",
      e: String((specialty && specialty.id) || validated.especialidadeId),
      c: String((specialty && specialty.clinicaFicticia) || validated.clinicaNome || ""),
      m: String((specialty && specialty.medicoFicticio) || validated.medicoNome || ""),
      w: sanitizePhone(cfg.whatsapp || ""),
      em: String(cfg.email || "").trim(),
      md: "r",
      dt: getTodayBR(),
      p: {
        id: "",
        n: String(pac.nome || ""),
        sx: "",
        dn: String(pac.dataNascimento || ""),
        end: String(pac.endereco || ""),
        esc: String(pac.escolaOuOcupacao || ""),
        atv: String(pac.atividades || "")
      },
      q: questions
    });
  }

  function buildWhatsAppUrl(phone, text) {
    var digits = sanitizePhone(phone);
    var base = digits ? ("https://wa.me/" + digits) : "https://wa.me/";
    return base + "?text=" + encodeURIComponent(String(text || ""));
  }

  function buildMailtoUrl(email, subject, body) {
    var addr = String(email || "").trim();
    return (
      "mailto:" + encodeURIComponent(addr) +
      "?subject=" + encodeURIComponent(String(subject || "Pré-Consulta Respondida")) +
      "&body=" + encodeURIComponent(String(body || ""))
    );
  }

  global.LinkCodec = {
    TOKEN_REGEX: TOKEN_REGEX,
    sanitizePhone: sanitizePhone,
    isValidToken: isValidToken,
    generateDisposableToken: generateDisposableToken,
    extractTokenFromUrl: extractTokenFromUrl,
    buildPatientTokenLink: buildPatientTokenLink,
    sanitizePayload: sanitizePayload,
    buildLinkPayloadFromState: buildLinkPayloadFromState,
    buildTriagePayload: buildTriagePayload,
    buildTriageJsonPayload: buildTriagePayload,
    normalizeTriageFromSheet: normalizeTriageFromSheet,
    parseAndValidateTriageJson: parseAndValidateTriageJson,
    buildReturnPayloadFromTriage: buildReturnPayloadFromTriage,
    buildWhatsAppUrl: buildWhatsAppUrl,
    buildMailtoUrl: buildMailtoUrl
  };
})(window);
