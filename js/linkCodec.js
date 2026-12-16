/* linkCodec.js — Codificação/decodificação compacta Base64URL (#d=...) e bloco estruturado WhatsApp/E-mail */
(function (global) {
  "use strict";

  var START_MARKER = "===TRIAGEM_INICIO===";
  var END_MARKER = "===TRIAGEM_FIM===";
  var WA_SAFE_LIMIT = 1800;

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

  function utf8ToBase64(str) {
    if (typeof TextEncoder === "function" && typeof btoa === "function") {
      var bytes = new TextEncoder().encode(str);
      var bin = "";
      for (var i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return btoa(bin);
    }
    if (typeof Buffer === "function") {
      return Buffer.from(str, "utf8").toString("base64");
    }
    return btoa(unescape(encodeURIComponent(str)));
  }

  function base64ToUtf8(b64) {
    if (typeof TextDecoder === "function" && typeof atob === "function") {
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new TextDecoder("utf-8").decode(bytes);
    }
    if (typeof Buffer === "function") {
      return Buffer.from(b64, "base64").toString("utf8");
    }
    return decodeURIComponent(escape(atob(b64)));
  }

  function encodeBase64Url(str) {
    return utf8ToBase64(String(str || ""))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  function decodeBase64Url(token) {
    var clean = String(token || "").replace(/\s+/g, "");
    var b64 = clean.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) {
      b64 += "=";
    }
    return base64ToUtf8(b64);
  }

  function stripRiskMetadata(q) {
    var item = {
      i: String(q.i || q.id || ""),
      s: q.s === "b" || q.secao === "base" ? "b" : "e",
      l: String(q.l || q.label || q.pergunta || ""),
      t: String(q.t || q.tipo || q.tipo_campo || "text"),
      o: Array.isArray(q.o) ? q.o.slice() : (Array.isArray(q.opcoes) ? q.opcoes.slice() : []),
      a: String(q.a !== undefined ? q.a : (q.respostaAnterior || ""))
    };
    return item;
  }

  function buildLinkPayloadFromState(specialty, spState, modo, clinicConfig) {
    var isRetorno = modo === "retorno" || modo === "r";
    var cfg = clinicConfig || {};
    var triAtual = spState && spState.triagemAtual ? spState.triagemAtual : null;
    var baseAnt = (spState && spState.baseAnterior) || specialty.triagemBaseAnterior || {};
    var perguntasSpec = (spState && Array.isArray(spState.perguntasConfig))
      ? spState.perguntasConfig
      : (specialty.perguntasEspecificas || []);

    function prevList(arrAtual, arrBase) {
      if (!isRetorno) return "";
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
        a: isRetorno ? String((triAtual && triAtual.queixaAtual) || baseAnt.queixaAnterior || "") : ""
      },
      {
        i: "medicamentos",
        s: "b",
        l: "Medicamentos em uso (um por linha ou separados por ponto e vírgula)",
        t: "textarea",
        o: [],
        a: prevList(triAtual && triAtual.medicamentos, baseAnt.medicamentos)
      },
      {
        i: "alergias",
        s: "b",
        l: "Alergias conhecidas",
        t: "textarea",
        o: [],
        a: prevList(triAtual && triAtual.alergias, baseAnt.alergias)
      },
      {
        i: "condicoesCronicas",
        s: "b",
        l: "Condições crônicas / Comorbidades",
        t: "textarea",
        o: [],
        a: prevList(triAtual && triAtual.condicoesCronicas, baseAnt.condicoesCronicas)
      }
    ];

    for (var i = 0; i < perguntasSpec.length; i++) {
      var p = perguntasSpec[i];
      var respPrev = "";
      if (isRetorno) {
        if (triAtual && triAtual.respostasEspecificas && triAtual.respostasEspecificas[p.id] !== undefined) {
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

    return {
      v: "1",
      e: String(specialty.id || "clinica_geral"),
      c: String(specialty.clinicaFicticia || ""),
      m: String(specialty.medicoFicticio || ""),
      w: sanitizePhone(cfg.whatsapp || ""),
      em: String(cfg.email || "").trim(),
      md: isRetorno ? "r" : "1",
      dt: getTodayBR(),
      p: {
        n: String((specialty.paciente && specialty.paciente.nome) || "Paciente"),
        i: String((specialty.paciente && specialty.paciente.idade) || "")
      },
      q: questions
    };
  }

  function encodeLinkPayload(payload) {
    if (!payload || typeof payload !== "object") {
      throw new Error("Payload de link inválido.");
    }
    var safeQuestions = Array.isArray(payload.q) ? payload.q.map(stripRiskMetadata) : [];
    var safePayload = {
      v: String(payload.v || "1"),
      e: String(payload.e || ""),
      c: String(payload.c || ""),
      m: String(payload.m || ""),
      w: sanitizePhone(payload.w || ""),
      em: String(payload.em || "").trim(),
      md: payload.md === "r" ? "r" : "1",
      dt: String(payload.dt || getTodayBR()),
      p: {
        n: String((payload.p && payload.p.n) || ""),
        i: String((payload.p && payload.p.i) || "")
      },
      q: safeQuestions
    };
    return encodeBase64Url(JSON.stringify(safePayload));
  }

  function extractTokenFromHash(hashOrUrl) {
    var raw = String(hashOrUrl || "").trim();
    if (!raw) return "";
    var hashIdx = raw.indexOf("#");
    if (hashIdx !== -1) {
      raw = raw.slice(hashIdx + 1);
    }
    if (raw.indexOf("d=") === 0) {
      return raw.slice(2).split("&")[0];
    }
    var match = raw.match(/(?:^|&)d=([^&]+)/);
    if (match && match[1]) {
      return match[1];
    }
    return raw;
  }

  function decodeLinkPayload(hashOrToken) {
    var token = extractTokenFromHash(hashOrToken);
    if (!token) {
      throw new Error("Link sem parâmetros de triagem.");
    }
    var jsonStr = decodeBase64Url(token);
    var parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.q)) {
      throw new Error("Estrutura de triagem inválida no link.");
    }
    parsed.v = String(parsed.v || "1");
    parsed.md = parsed.md === "r" ? "r" : "1";
    parsed.w = sanitizePhone(parsed.w || "");
    parsed.em = String(parsed.em || "").trim();
    parsed.p = parsed.p && typeof parsed.p === "object" ? parsed.p : { n: "Paciente", i: "" };
    parsed.q = parsed.q.map(stripRiskMetadata);
    return parsed;
  }

  function buildPatientLink(baseUrl, payload) {
    var base = String(baseUrl || "./paciente.html").split("#")[0];
    return base + "#d=" + encodeLinkPayload(payload);
  }

  function buildResponseMessage(linkPayload, responses, specialtyName) {
    var isRetorno = linkPayload.md === "r";
    var compactRows = [];
    var humanLines = [];

    var pacNome = (linkPayload.p && linkPayload.p.n) || "Paciente";
    var pacIdade = (linkPayload.p && linkPayload.p.i) || "";
    var espLabel = specialtyName || linkPayload.e || "Consulta";

    humanLines.push("📋 *PRÉ-CONSULTA RESPONDIDA*");
    humanLines.push("Paciente: *" + pacNome + "*" + (pacIdade ? " (" + pacIdade + ")" : ""));
    humanLines.push("Especialidade: " + espLabel);
    humanLines.push("Tipo: " + (isRetorno ? "Retorno / Remarcação" : "1ª Consulta"));
    humanLines.push("Data: " + (linkPayload.dt || getTodayBR()));
    humanLines.push("");

    var list = Array.isArray(responses) ? responses : [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var ant = String(item.a || "").trim();
      var val = String(item.v || "").trim();
      var st = item.st;
      if (!st) {
        if (isRetorno) {
          st = ant.toLowerCase() === val.toLowerCase() ? "mantido" : "alterado";
        } else {
          st = val ? "novo" : "pendente";
        }
      }

      compactRows.push({
        i: String(item.i || ""),
        l: String(item.l || ""),
        a: ant,
        v: val,
        st: st
      });

      var tag = "";
      if (isRetorno) {
        tag = st === "mantido" ? " [Mantido]" : " [Alterado]";
      }
      humanLines.push("• *" + String(item.l || item.i) + "*" + tag + ": " + (val || "(não informado)"));
    }

    var responseObj = {
      v: "1",
      e: String(linkPayload.e || ""),
      md: isRetorno ? "r" : "1",
      dt: String(linkPayload.dt || getTodayBR()),
      p: {
        n: pacNome,
        i: pacIdade
      },
      r: compactRows
    };

    var token = encodeBase64Url(JSON.stringify(responseObj));

    humanLines.push("");
    humanLines.push(START_MARKER);
    humanLines.push(token);
    humanLines.push(END_MARKER);

    var fullText = humanLines.join("\n");
    var encodedLength = encodeURIComponent(fullText).length;

    return {
      text: fullText,
      token: token,
      payload: responseObj,
      encodedLength: encodedLength,
      exceedsWaLimit: encodedLength > WA_SAFE_LIMIT
    };
  }

  function parseResponseMessage(rawText) {
    var text = String(rawText || "");
    var startIdx = text.indexOf(START_MARKER);
    var endIdx = text.indexOf(END_MARKER);

    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      throw new Error(
        "Bloco estruturado não encontrado. Certifique-se de colar a mensagem completa contendo " +
        START_MARKER + " e " + END_MARKER + "."
      );
    }

    var token = text.slice(startIdx + START_MARKER.length, endIdx).trim();
    if (!token) {
      throw new Error("Bloco de triagem vazio.");
    }

    var jsonStr = decodeBase64Url(token);
    var parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.r)) {
      throw new Error("Conteúdo do bloco de triagem inválido.");
    }

    parsed.v = String(parsed.v || "1");
    parsed.md = parsed.md === "r" ? "r" : "1";
    parsed.p = parsed.p && typeof parsed.p === "object" ? parsed.p : { n: "Paciente", i: "" };
    return parsed;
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
    START_MARKER: START_MARKER,
    END_MARKER: END_MARKER,
    WA_SAFE_LIMIT: WA_SAFE_LIMIT,
    sanitizePhone: sanitizePhone,
    encodeBase64Url: encodeBase64Url,
    decodeBase64Url: decodeBase64Url,
    buildLinkPayloadFromState: buildLinkPayloadFromState,
    encodeLinkPayload: encodeLinkPayload,
    decodeLinkPayload: decodeLinkPayload,
    buildPatientLink: buildPatientLink,
    buildResponseMessage: buildResponseMessage,
    parseResponseMessage: parseResponseMessage,
    buildWhatsAppUrl: buildWhatsAppUrl,
    buildMailtoUrl: buildMailtoUrl
  };
})(window);
