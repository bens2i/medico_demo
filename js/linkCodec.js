/* linkCodec.js — Compressão LZ leve + Base64URL para #d=... e bloco estruturado WhatsApp/E-mail */
(function (global) {
  "use strict";

  var START_MARKER = "===TRIAGEM_INICIO===";
  var END_MARKER = "===TRIAGEM_FIM===";
  var WA_SAFE_LIMIT = 1800;
  var LZ_PREFIX = "z.";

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

  function stringToUtf8Bytes(str) {
    if (typeof TextEncoder === "function") {
      return new TextEncoder().encode(str);
    }
    if (typeof Buffer === "function") {
      return new Uint8Array(Buffer.from(str, "utf8"));
    }
    var bin = unescape(encodeURIComponent(str));
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function utf8BytesToString(bytes) {
    if (typeof TextDecoder === "function") {
      return new TextDecoder("utf-8").decode(bytes);
    }
    if (typeof Buffer === "function") {
      return Buffer.from(bytes).toString("utf8");
    }
    var bin = "";
    for (var i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return decodeURIComponent(escape(bin));
  }

  function bytesToBase64Url(bytes) {
    var b64;
    if (typeof btoa === "function") {
      var bin = "";
      for (var i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      b64 = btoa(bin);
    } else if (typeof Buffer === "function") {
      b64 = Buffer.from(bytes).toString("base64");
    } else {
      throw new Error("Base64 não suportado neste ambiente.");
    }
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function base64UrlToBytes(token) {
    var clean = String(token || "").replace(/\s+/g, "");
    var b64 = clean.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) {
      b64 += "=";
    }
    if (typeof atob === "function") {
      var bin = atob(b64);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        out[i] = bin.charCodeAt(i);
      }
      return out;
    }
    if (typeof Buffer === "function") {
      return new Uint8Array(Buffer.from(b64, "base64"));
    }
    throw new Error("Base64 decode não suportado neste ambiente.");
  }

  // LZSS leve sobre bytes UTF-8: janela 4095 bytes, match 3..18 bytes
  function lzCompressBytes(input) {
    var out = [];
    var i = 0;
    var n = input.length;

    while (i < n) {
      var flagPos = out.length;
      out.push(0);
      var flags = 0;

      for (var bit = 0; bit < 8 && i < n; bit++) {
        var bestLen = 0;
        var bestDist = 0;
        var winStart = i > 4095 ? i - 4095 : 0;
        var maxLen = Math.min(18, n - i);

        if (maxLen >= 3) {
          for (var j = i - 1; j >= winStart; j--) {
            if (input[j] === input[i] && input[j + 1] === input[i + 1] && input[j + 2] === input[i + 2]) {
              var len = 3;
              while (len < maxLen && input[j + len] === input[i + len]) {
                len++;
              }
              if (len > bestLen) {
                bestLen = len;
                bestDist = i - j;
                if (bestLen === maxLen) break;
              }
            }
          }
        }

        if (bestLen >= 3) {
          flags |= (1 << bit);
          var packed = ((bestDist - 1) << 4) | (bestLen - 3);
          out.push((packed >> 8) & 0xff, packed & 0xff);
          i += bestLen;
        } else {
          out.push(input[i]);
          i++;
        }
      }
      out[flagPos] = flags;
    }

    return new Uint8Array(out);
  }

  function lzDecompressBytes(input) {
    var out = [];
    var i = 0;
    var n = input.length;

    while (i < n) {
      var flags = input[i++];
      for (var bit = 0; bit < 8 && i < n; bit++) {
        if (flags & (1 << bit)) {
          if (i + 1 >= n) break;
          var hi = input[i++];
          var lo = input[i++];
          var packed = (hi << 8) | lo;
          var dist = (packed >> 4) + 1;
          var len = (packed & 0x0f) + 3;
          var start = out.length - dist;
          for (var k = 0; k < len; k++) {
            out.push(out[start + k]);
          }
        } else {
          out.push(input[i++]);
        }
      }
    }

    return new Uint8Array(out);
  }

  function encodeBase64Url(str) {
    return bytesToBase64Url(stringToUtf8Bytes(String(str || "")));
  }

  function decodeBase64Url(token) {
    var clean = String(token || "").replace(/\s+/g, "");
    if (clean.indexOf(LZ_PREFIX) === 0) {
      var compressed = base64UrlToBytes(clean.slice(LZ_PREFIX.length));
      return utf8BytesToString(lzDecompressBytes(compressed));
    }
    return utf8BytesToString(base64UrlToBytes(clean));
  }

  function compressToBase64Url(str) {
    var rawBytes = stringToUtf8Bytes(String(str || ""));
    var compressed = lzCompressBytes(rawBytes);
    if (compressed.length + 2 < rawBytes.length) {
      return LZ_PREFIX + bytesToBase64Url(compressed);
    }
    return bytesToBase64Url(rawBytes);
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

    return {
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
    };
  }

  function encodeLinkPayload(payload) {
    if (!payload || typeof payload !== "object") {
      throw new Error("Payload de link inválido.");
    }
    var safeQuestions = Array.isArray(payload.q) ? payload.q.map(stripRiskMetadata) : [];
    var safePayload = {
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
    return compressToBase64Url(JSON.stringify(safePayload));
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
    parsed.v = String(parsed.v || "2");
    parsed.md = parsed.md === "r" ? "r" : "1";
    parsed.w = sanitizePhone(parsed.w || "");
    parsed.em = String(parsed.em || "").trim();
    parsed.p = normalizePatientRegistration(parsed.p);
    parsed.q = parsed.q.map(stripRiskMetadata);
    return parsed;
  }

  function buildPatientLink(baseUrl, payload) {
    var base = String(baseUrl || "./paciente.html").split("#")[0];
    return base + "#d=" + encodeLinkPayload(payload);
  }

  function buildResponseMessage(linkPayload, responses, specialtyName, patientRegOverride) {
    var isRetorno = linkPayload.md === "r";
    var compactRows = [];
    var humanLines = [];

    var reg = normalizePatientRegistration(patientRegOverride || linkPayload.p);
    var pacNome = reg.n || "Paciente";
    var espLabel = specialtyName || linkPayload.e || "Consulta";

    humanLines.push("📋 *PRÉ-CONSULTA RESPONDIDA*");
    humanLines.push("Paciente: *" + pacNome + "*");
    if (reg.dn) humanLines.push("Data de nascimento: " + reg.dn);
    if (reg.esc) humanLines.push("Escola / Ocupação: " + reg.esc);
    if (reg.atv) humanLines.push("Atividades: " + reg.atv);
    if (reg.end) humanLines.push("Endereço: " + reg.end);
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
      v: "2",
      e: String(linkPayload.e || ""),
      md: isRetorno ? "r" : "1",
      dt: String(linkPayload.dt || getTodayBR()),
      p: reg,
      r: compactRows
    };

    var token = compressToBase64Url(JSON.stringify(responseObj));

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

    parsed.v = String(parsed.v || "2");
    parsed.md = parsed.md === "r" ? "r" : "1";
    parsed.p = normalizePatientRegistration(parsed.p);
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

  function slugifyName(str) {
    return String(str || "paciente")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || "paciente";
  }

  function buildTriageJsonFilename(pacienteNome, dataEnvio) {
    var slug = slugifyName(pacienteNome);
    var dt = String(dataEnvio || getTodayBR()).replace(/\//g, "-");
    return "triagem_" + slug + "_" + dt + ".json";
  }

  function buildTriageJsonPayload(linkPayload, answersList, specialtyName, patientRegOverride) {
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

  function parseAndValidateTriageJson(rawInput, validSpecialtyIds) {
    var obj;
    if (typeof rawInput === "string") {
      try {
        obj = JSON.parse(rawInput);
      } catch (e) {
        throw new Error("Arquivo JSON inválido ou corrompido.");
      }
    } else if (rawInput && typeof rawInput === "object") {
      obj = rawInput;
    } else {
      throw new Error("Conteúdo de triagem inválido.");
    }

    if (!obj || obj.tipoArquivo !== "triagem_paciente") {
      throw new Error('Arquivo não reconhecido: esperado tipoArquivo "triagem_paciente".');
    }
    if (!obj.especialidadeId || typeof obj.especialidadeId !== "string") {
      throw new Error("Campo especialidadeId ausente ou inválido no JSON.");
    }
    if (Array.isArray(validSpecialtyIds) && validSpecialtyIds.length > 0) {
      if (validSpecialtyIds.indexOf(obj.especialidadeId) === -1) {
        throw new Error("Especialidade desconhecida no JSON: " + obj.especialidadeId);
      }
    }
    if (!Array.isArray(obj.respostas)) {
      throw new Error("Campo respostas ausente ou inválido no JSON.");
    }
    if (!obj.paciente || typeof obj.paciente !== "object") {
      obj.paciente = { nome: "", dataNascimento: "", endereco: "", escolaOuOcupacao: "", atividades: "" };
    }

    return obj;
  }

  function buildReturnPayloadFromTriageJson(triageJson, specialty, spState, clinicConfig) {
    var validated = parseAndValidateTriageJson(triageJson);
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

    // Mescla perguntas atuais da especialidade (incluindo novas criadas pelo médico com valorAnterior vazio)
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
    return {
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
    };
  }

  function downloadTriageJson(filename, jsonObj) {
    var content = typeof jsonObj === "string" ? jsonObj : JSON.stringify(jsonObj, null, 2);
    var blob = new Blob([content], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename || "triagem_paciente.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  global.LinkCodec = {
    START_MARKER: START_MARKER,
    END_MARKER: END_MARKER,
    WA_SAFE_LIMIT: WA_SAFE_LIMIT,
    LZ_PREFIX: LZ_PREFIX,
    sanitizePhone: sanitizePhone,
    encodeBase64Url: encodeBase64Url,
    decodeBase64Url: decodeBase64Url,
    compressToBase64Url: compressToBase64Url,
    buildLinkPayloadFromState: buildLinkPayloadFromState,
    encodeLinkPayload: encodeLinkPayload,
    decodeLinkPayload: decodeLinkPayload,
    buildPatientLink: buildPatientLink,
    buildResponseMessage: buildResponseMessage,
    parseResponseMessage: parseResponseMessage,
    buildTriageJsonFilename: buildTriageJsonFilename,
    buildTriageJsonPayload: buildTriageJsonPayload,
    parseAndValidateTriageJson: parseAndValidateTriageJson,
    buildReturnPayloadFromTriageJson: buildReturnPayloadFromTriageJson,
    downloadTriageJson: downloadTriageJson,
    buildWhatsAppUrl: buildWhatsAppUrl,
    buildMailtoUrl: buildMailtoUrl
  };
})(window);
