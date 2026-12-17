/**
 * apps_script/Code.gs — Web App Google Apps Script para Demo Jornada do Paciente
 * Conecta o frontend estático (index.html / paciente.html) às abas Tokens e Triagens do Google Sheets.
 */

var SHEET_TOKENS = "Tokens";
var SHEET_TRIAGENS = "Triagens";

var TOKEN_REGEX = /^[A-Za-z0-9]{8,12}$/;
var TOKEN_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
var DEFAULT_TOKEN_LENGTH = 10;

var MAX_TOKENS_PER_DAY = 50;
var MAX_SUBMISSIONS_PER_DAY = 50;
var RETENTION_DAYS = 7;

var VALID_SPECIALTIES = [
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
  "gastroenterologia"
];

var VALID_MODES = ["primeira_consulta", "retorno"];
var VALID_STATUSES = ["pendente", "usado", "expirado"];

var TOKENS_HEADERS = [
  "token",
  "status",
  "especialidade_id",
  "modo",
  "payload_json",
  "criado_em",
  "usado_em"
];

var TRIAGENS_HEADERS = [
  "triagem_id",
  "token",
  "especialidade_id",
  "modo",
  "paciente_nome",
  "paciente_data_nasc",
  "resumo_json",
  "criado_em"
];

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function nowIso_() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

function todayKey_() {
  return new Date().toISOString().slice(0, 10);
}

function isOlderThanRetention_(isoDateStr) {
  if (!isoDateStr) return true;
  var ts = Date.parse(String(isoDateStr));
  if (isNaN(ts)) return true;
  var maxAgeMs = RETENTION_DAYS * 24 * 60 * 60 * 1000;
  return (Date.now() - ts) > maxAgeMs;
}

function getOrCreateSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

function stripForbiddenClinicalKeys_(value) {
  if (Array.isArray(value)) {
    return value.map(stripForbiddenClinicalKeys_);
  }
  if (value && typeof value === "object") {
    var clean = {};
    var keys = Object.keys(value);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === "regraRisco" || k === "orientacaoManejo" || k === "gatilhos") {
        continue;
      }
      clean[k] = stripForbiddenClinicalKeys_(value[k]);
    }
    return clean;
  }
  return value;
}

function generateToken_(length) {
  var len = length || DEFAULT_TOKEN_LENGTH;
  var out = "";
  for (var i = 0; i < len; i++) {
    var idx = Math.floor(Math.random() * TOKEN_ALPHABET.length);
    out += TOKEN_ALPHABET.charAt(idx);
  }
  return out;
}

function checkAndIncrementDailyLimit_(prefix, maxLimit) {
  var props = PropertiesService.getScriptProperties();
  var key = prefix + "_" + todayKey_();
  var current = parseInt(props.getProperty(key) || "0", 10);
  if (isNaN(current)) current = 0;
  if (current >= maxLimit) {
    return false;
  }
  props.setProperty(key, String(current + 1));
  return true;
}

function findTokenRow_(sheet, token) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  var values = sheet.getRange(2, 1, lastRow - 1, TOKENS_HEADERS.length).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]) === token) {
      return {
        rowIndex: i + 2,
        row: values[i]
      };
    }
  }
  return null;
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || "").trim();

    if (action === "get_token") {
      return handleGetToken_(params);
    }
    if (action === "list_triages") {
      return handleListTriages_(params);
    }
    return jsonResponse_({ ok: false, error: "acao_invalida" });
  } catch (err) {
    return jsonResponse_({ ok: false, error: "erro_interno" });
  }
}

function handleGetToken_(params) {
  var token = String(params.t || "").trim();
  if (!TOKEN_REGEX.test(token)) {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  var sheet = getOrCreateSheet_(SHEET_TOKENS, TOKENS_HEADERS);
  var found = findTokenRow_(sheet, token);
  if (!found) {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  var row = found.row;
  var status = String(row[1] || "");
  var especialidadeId = String(row[2] || "");
  var modo = String(row[3] || "primeira_consulta");
  var payloadRaw = String(row[4] || "");
  var criadoEm = String(row[5] || "");

  if (status !== "pendente") {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  if (isOlderThanRetention_(criadoEm)) {
    sheet.getRange(found.rowIndex, 2).setValue("expirado");
    sheet.getRange(found.rowIndex, 5).setValue("");
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  var payload = {};
  try {
    payload = payloadRaw ? stripForbiddenClinicalKeys_(JSON.parse(payloadRaw)) : {};
  } catch (err) {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  return jsonResponse_({
    ok: true,
    data: {
      token: token,
      especialidadeId: especialidadeId,
      modo: modo,
      payload: payload
    }
  });
}

function handleListTriages_(params) {
  var limit = parseInt(params.limit || "30", 10);
  if (isNaN(limit) || limit < 1) limit = 30;
  if (limit > 100) limit = 100;

  var filterEsp = String(params.especialidade_id || "").trim();
  if (filterEsp && VALID_SPECIALTIES.indexOf(filterEsp) === -1) {
    return jsonResponse_({ ok: false, error: "especialidade_invalida" });
  }

  var sheet = getOrCreateSheet_(SHEET_TRIAGENS, TRIAGENS_HEADERS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return jsonResponse_({ ok: true, triagens: [] });
  }

  var values = sheet.getRange(2, 1, lastRow - 1, TRIAGENS_HEADERS.length).getValues();
  var triagens = [];

  for (var i = values.length - 1; i >= 0 && triagens.length < limit; i--) {
    var row = values[i];
    var espId = String(row[2] || "");
    if (filterEsp && espId !== filterEsp) {
      continue;
    }
    var resumo = {};
    try {
      resumo = row[6] ? stripForbiddenClinicalKeys_(JSON.parse(String(row[6]))) : {};
    } catch (err) {
      resumo = {};
    }
    triagens.push({
      triagemId: String(row[0] || ""),
      token: String(row[1] || ""),
      especialidadeId: espId,
      modo: String(row[3] || "primeira_consulta"),
      pacienteNome: String(row[4] || ""),
      pacienteDataNasc: String(row[5] || ""),
      resumo: resumo,
      criadoEm: String(row[7] || "")
    });
  }

  return jsonResponse_({ ok: true, triagens: triagens });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!rawBody) {
      return jsonResponse_({ ok: false, error: "corpo_vazio" });
    }

    var body;
    try {
      body = JSON.parse(rawBody);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: "json_invalido" });
    }

    var action = String((body && body.action) || "").trim();
    if (action === "create_token") {
      return handleCreateToken_(body);
    }
    if (action === "submit_triage") {
      return handleSubmitTriage_(body);
    }
    return jsonResponse_({ ok: false, error: "acao_invalida" });
  } catch (err) {
    return jsonResponse_({ ok: false, error: "erro_interno" });
  } finally {
    lock.releaseLock();
  }
}

function handleCreateToken_(body) {
  var especialidadeId = String(body.especialidadeId || "").trim();
  if (VALID_SPECIALTIES.indexOf(especialidadeId) === -1) {
    return jsonResponse_({ ok: false, error: "especialidade_invalida" });
  }

  var modo = String(body.modo || "primeira_consulta").trim();
  if (VALID_MODES.indexOf(modo) === -1) {
    return jsonResponse_({ ok: false, error: "modo_invalido" });
  }

  if (!checkAndIncrementDailyLimit_("tokens", MAX_TOKENS_PER_DAY)) {
    return jsonResponse_({ ok: false, error: "limite_diario_atingido" });
  }

  var sheet = getOrCreateSheet_(SHEET_TOKENS, TOKENS_HEADERS);
  var token = "";
  for (var attempt = 0; attempt < 5; attempt++) {
    var candidate = generateToken_(DEFAULT_TOKEN_LENGTH);
    if (!findTokenRow_(sheet, candidate)) {
      token = candidate;
      break;
    }
  }
  if (!token || !TOKEN_REGEX.test(token)) {
    return jsonResponse_({ ok: false, error: "falha_gerar_token" });
  }

  var safePayload = stripForbiddenClinicalKeys_(body.payload || {});
  var createdAt = nowIso_();

  sheet.appendRow([
    token,
    "pendente",
    especialidadeId,
    modo,
    JSON.stringify(safePayload),
    createdAt,
    ""
  ]);

  return jsonResponse_({
    ok: true,
    token: token,
    query: "?t=" + token
  });
}

function handleSubmitTriage_(body) {
  var token = String(body.token || "").trim();
  if (!TOKEN_REGEX.test(token)) {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  if (!checkAndIncrementDailyLimit_("submissions", MAX_SUBMISSIONS_PER_DAY)) {
    return jsonResponse_({ ok: false, error: "limite_diario_atingido" });
  }

  var tokensSheet = getOrCreateSheet_(SHEET_TOKENS, TOKENS_HEADERS);
  var found = findTokenRow_(tokensSheet, token);
  if (!found) {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  var row = found.row;
  var status = String(row[1] || "");
  var especialidadeId = String(row[2] || "");
  var modo = String(row[3] || "primeira_consulta");
  var criadoEm = String(row[5] || "");

  if (status !== "pendente") {
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  if (isOlderThanRetention_(criadoEm)) {
    tokensSheet.getRange(found.rowIndex, 2).setValue("expirado");
    tokensSheet.getRange(found.rowIndex, 5).setValue("");
    return jsonResponse_({ ok: false, error: "token_invalido_ou_usado" });
  }

  var paciente = stripForbiddenClinicalKeys_(body.paciente || {});
  var respostas = Array.isArray(body.respostas)
    ? stripForbiddenClinicalKeys_(body.respostas)
    : [];

  var resumo = {
    paciente: {
      nome: String(paciente.nome || ""),
      dataNascimento: String(paciente.dataNascimento || ""),
      endereco: String(paciente.endereco || ""),
      escolaOuOcupacao: String(paciente.escolaOuOcupacao || ""),
      atividades: String(paciente.atividades || "")
    },
    respostas: respostas
  };

  var nowIso = nowIso_();
  var triagemId = "trg_" + generateToken_(10);
  var triagensSheet = getOrCreateSheet_(SHEET_TRIAGENS, TRIAGENS_HEADERS);

  triagensSheet.appendRow([
    triagemId,
    token,
    especialidadeId,
    modo,
    resumo.paciente.nome,
    resumo.paciente.dataNascimento,
    JSON.stringify(resumo),
    nowIso
  ]);

  // Invalida imediatamente o token e limpa payload_json
  tokensSheet.getRange(found.rowIndex, 2).setValue("usado");
  tokensSheet.getRange(found.rowIndex, 5).setValue("");
  tokensSheet.getRange(found.rowIndex, 7).setValue(nowIso);

  return jsonResponse_({
    ok: true,
    triagemId: triagemId
  });
}

function cleanupOldRecords() {
  var sheetsToClean = [
    { name: SHEET_TOKENS, headers: TOKENS_HEADERS, dateColIndex: 5 },
    { name: SHEET_TRIAGENS, headers: TRIAGENS_HEADERS, dateColIndex: 7 }
  ];

  for (var s = 0; s < sheetsToClean.length; s++) {
    var cfg = sheetsToClean[s];
    var sheet = getOrCreateSheet_(cfg.name, cfg.headers);
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) continue;

    var values = sheet.getRange(2, 1, lastRow - 1, cfg.headers.length).getValues();
    for (var i = values.length - 1; i >= 0; i--) {
      var createdIso = String(values[i][cfg.dateColIndex] || "");
      if (isOlderThanRetention_(createdIso)) {
        sheet.deleteRow(i + 2);
      }
    }
  }
}
