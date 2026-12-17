/* sheetsClient.js — Cliente HTTP puro para Google Apps Script (Tokens e Triagens) */
(function (global) {
  "use strict";

  var TOKEN_REGEX = /^[A-Za-z0-9]{8,12}$/;

  function getEndpointUrl() {
    var cfg = global.APP_CONFIG || {};
    return String(cfg.APPS_SCRIPT_URL || "").trim();
  }

  function isConfigured() {
    var url = getEndpointUrl();
    return Boolean(url && /^https?:\/\/.+/i.test(url));
  }

  function ensureConfigured() {
    if (!isConfigured()) {
      throw new Error(
        "Endpoint do Google Apps Script não configurado. Informe APPS_SCRIPT_URL em js/config.js."
      );
    }
    return getEndpointUrl();
  }

  function parseJsonResponse(res) {
    if (!res.ok) {
      throw new Error("Falha na comunicação com o Google Sheets (HTTP " + res.status + ").");
    }
    return res.text().then(function (text) {
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error("Resposta inválida do Google Apps Script.");
      }
    });
  }

  function requestGet(queryParams) {
    var baseUrl;
    try {
      baseUrl = ensureConfigured();
    } catch (err) {
      return Promise.reject(err);
    }

    var parts = [];
    var keys = Object.keys(queryParams || {});
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (queryParams[k] !== undefined && queryParams[k] !== null && queryParams[k] !== "") {
        parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(queryParams[k])));
      }
    }
    var sep = baseUrl.indexOf("?") === -1 ? "?" : "&";
    var url = baseUrl + (parts.length > 0 ? sep + parts.join("&") : "");

    return fetch(url, {
      method: "GET",
      redirect: "follow"
    }).then(parseJsonResponse);
  }

  function requestPost(bodyObj) {
    var baseUrl;
    try {
      baseUrl = ensureConfigured();
    } catch (err) {
      return Promise.reject(err);
    }

    // Content-Type text/plain;charset=utf-8 evita preflight CORS no Google Apps Script
    return fetch(baseUrl, {
      method: "POST",
      redirect: "follow",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(bodyObj)
    }).then(parseJsonResponse);
  }

  function createToken(especialidadeId, modo, payload) {
    return requestPost({
      action: "create_token",
      especialidadeId: String(especialidadeId || ""),
      modo: modo === "retorno" ? "retorno" : "primeira_consulta",
      payload: payload || {}
    }).then(function (data) {
      if (!data || !data.ok) {
        throw new Error((data && data.error) || "Não foi possível gerar o token no Google Sheets.");
      }
      return data;
    });
  }

  function getToken(token) {
    var clean = String(token || "").trim();
    if (!TOKEN_REGEX.test(clean)) {
      return Promise.resolve({ ok: false, error: "token_invalido_ou_usado" });
    }
    return requestGet({
      action: "get_token",
      t: clean
    });
  }

  function submitTriage(token, paciente, respostas) {
    var clean = String(token || "").trim();
    if (!TOKEN_REGEX.test(clean)) {
      return Promise.reject(new Error("token_invalido_ou_usado"));
    }
    return requestPost({
      action: "submit_triage",
      token: clean,
      paciente: paciente || {},
      respostas: Array.isArray(respostas) ? respostas : []
    }).then(function (data) {
      if (!data || !data.ok) {
        throw new Error((data && data.error) || "Não foi possível enviar a triagem.");
      }
      return data;
    });
  }

  function listTriages(options) {
    var opts = options || {};
    var params = {
      action: "list_triages",
      limit: opts.limit || 30
    };
    if (opts.especialidadeId) {
      params.especialidade_id = opts.especialidadeId;
    }
    return requestGet(params).then(function (data) {
      if (!data || !data.ok) {
        throw new Error((data && data.error) || "Não foi possível listar as triagens do Google Sheets.");
      }
      return Array.isArray(data.triagens) ? data.triagens : [];
    });
  }

  global.SheetsClient = {
    TOKEN_REGEX: TOKEN_REGEX,
    getEndpointUrl: getEndpointUrl,
    isConfigured: isConfigured,
    createToken: createToken,
    getToken: getToken,
    submitTriage: submitTriage,
    listTriages: listTriages
  };
})(window);
