/* state.js — Gestão de estado em memória + localStorage + resetDemo() */
(function (global) {
  "use strict";

  var STORAGE_KEY = "jornada_paciente_demo_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getSpecialties() {
    return Array.isArray(global.SPECIALTIES_DATA) ? global.SPECIALTIES_DATA : [];
  }

  function getSpecialtyById(id) {
    var list = getSpecialties();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || null;
  }

  function buildInitialSpecialtyState(sp) {
    var respostas = {};
    var statusPerguntas = {};
    for (var i = 0; i < sp.perguntasEspecificas.length; i++) {
      var p = sp.perguntasEspecificas[i];
      respostas[p.id] = p.respostaAnterior;
      statusPerguntas[p.id] = "mantem";
    }

    var defaultKits = sp.kitsPosConsulta.length > 0 ? [sp.kitsPosConsulta[0].id] : [];

    return {
      modoTriagem: "retorno",
      perguntasConfig: deepClone(sp.perguntasEspecificas),
      baseAnterior: deepClone(sp.triagemBaseAnterior),
      triagemImportadaMeta: null,
      triagemAtual: {
        queixaAtual: sp.triagemBaseAnterior.queixaAnterior,
        medicamentos: deepClone(sp.triagemBaseAnterior.medicamentos),
        alergias: deepClone(sp.triagemBaseAnterior.alergias),
        condicoesCronicas: deepClone(sp.triagemBaseAnterior.condicoesCronicas),
        respostasEspecificas: respostas,
        statusBlocos: {
          queixa: "mantem",
          medicamentos: "mantem",
          alergias: "mantem",
          condicoesCronicas: "mantem"
        },
        statusPerguntas: statusPerguntas
      },
      exames: {
        datas: deepClone(sp.examesIniciais.datas),
        biomarcadores: deepClone(sp.examesIniciais.biomarcadores),
        laudoSimulado: deepClone(sp.examesIniciais.laudoSimulado),
        laudoImportado: false
      },
      historico: deepClone(sp.historicoInicial),
      metricas: deepClone(sp.metricasHistorico),
      prontuarioEditado: null,
      posConsulta: {
        kitsSelecionados: defaultKits,
        observacoes: "",
        dataRetorno: ""
      }
    };
  }

  function buildDefaultState() {
    var list = getSpecialties();
    var bySpecialty = {};
    for (var i = 0; i < list.length; i++) {
      bySpecialty[list[i].id] = buildInitialSpecialtyState(list[i]);
    }
    return {
      activeSpecialtyId: list.length > 0 ? list[0].id : "clinica_geral",
      activeTab: "pre-consulta",
      theme: "light",
      clinicConfig: {
        whatsapp: "5511999999999",
        email: "recepcao@clinicaexemplo.com.br"
      },
      bySpecialty: bySpecialty
    };
  }

  function safeLoad() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.bySpecialty) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function safeSave(stateObj) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateObj));
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeClear() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  var state = buildDefaultState();
  var listeners = [];

  function init() {
    var saved = safeLoad();
    var fresh = buildDefaultState();
    if (saved) {
      fresh.activeSpecialtyId = getSpecialtyById(saved.activeSpecialtyId)
        ? saved.activeSpecialtyId
        : fresh.activeSpecialtyId;
      fresh.activeTab = saved.activeTab || "pre-consulta";
      fresh.theme = saved.theme === "dark" ? "dark" : "light";
      if (saved.clinicConfig && typeof saved.clinicConfig === "object") {
        fresh.clinicConfig = {
          whatsapp: String(saved.clinicConfig.whatsapp || ""),
          email: String(saved.clinicConfig.email || "")
        };
      }
      for (var key in fresh.bySpecialty) {
        if (Object.prototype.hasOwnProperty.call(fresh.bySpecialty, key) && saved.bySpecialty[key]) {
          var merged = saved.bySpecialty[key];
          if (!Array.isArray(merged.perguntasConfig)) {
            merged.perguntasConfig = fresh.bySpecialty[key].perguntasConfig;
          }
          if (!merged.baseAnterior) {
            merged.baseAnterior = fresh.bySpecialty[key].baseAnterior;
          }
          fresh.bySpecialty[key] = merged;
        }
      }
    }
    state = fresh;
    return state;
  }

  function notify() {
    safeSave(state);
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](state);
      } catch (e) {
        // Evita que erro em um listener interrompa os demais
      }
    }
  }

  function subscribe(fn) {
    if (typeof fn === "function") {
      listeners.push(fn);
    }
  }

  function getState() {
    return state;
  }

  function getCurrentSpecialty() {
    return getSpecialtyById(state.activeSpecialtyId);
  }

  function getCurrentSpecialtyState() {
    var sp = getCurrentSpecialty();
    if (!sp) return null;
    if (!state.bySpecialty[sp.id]) {
      state.bySpecialty[sp.id] = buildInitialSpecialtyState(sp);
    }
    return state.bySpecialty[sp.id];
  }

  function setActiveSpecialty(id) {
    if (!getSpecialtyById(id)) return;
    state.activeSpecialtyId = id;
    notify();
  }

  function setActiveTab(tabId) {
    state.activeTab = tabId;
    notify();
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    notify();
  }

  function setModoTriagem(modo) {
    var spState = getCurrentSpecialtyState();
    var sp = getCurrentSpecialty();
    if (!spState || !sp) return;
    spState.modoTriagem = modo === "primeira" ? "primeira" : "retorno";
    if (spState.modoTriagem === "retorno") {
      // Restaura referência anterior caso campos estejam vazios
      if (!spState.triagemAtual.queixaAtual) {
        spState.triagemAtual.queixaAtual = sp.triagemBaseAnterior.queixaAnterior;
      }
    }
    notify();
  }

  function updateCurrentSpecialtyState(updaterFn, options) {
    var spState = getCurrentSpecialtyState();
    if (!spState || typeof updaterFn !== "function") return;
    updaterFn(spState, getCurrentSpecialty());
    if (options && options.silent) {
      safeSave(state);
    } else {
      notify();
    }
  }

  function parseListText(text) {
    return String(text || "")
      .split(/\n|;/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function importTriagemFromCsvPayload(parsedCsv, sourceLabel) {
    if (!parsedCsv || !parsedCsv.meta || !Array.isArray(parsedCsv.perguntas)) return false;
    var meta = parsedCsv.meta;
    if (meta.especialidade_id && getSpecialtyById(meta.especialidade_id)) {
      state.activeSpecialtyId = meta.especialidade_id;
    }
    var sp = getCurrentSpecialty();
    var spState = getCurrentSpecialtyState();
    if (!sp || !spState) return false;

    var isRetorno = meta.modo === "retorno";
    spState.modoTriagem = isRetorno ? "retorno" : "primeira";
    spState.triagemImportadaMeta = {
      pacienteNome: meta.paciente_nome || sp.paciente.nome,
      pacienteIdade: meta.paciente_idade || sp.paciente.idade,
      modo: meta.modo || "primeira_consulta",
      dataReferencia: meta.data_referencia || "",
      origem: sourceLabel || "CSV enviado pelo paciente"
    };

    var newBaseAnt = deepClone(spState.baseAnterior || sp.triagemBaseAnterior);
    var newPerguntasConfig = [];
    var newRespostasEsp = {};
    var newStatusPerg = {};

    for (var i = 0; i < parsedCsv.perguntas.length; i++) {
      var q = parsedCsv.perguntas[i];
      if (q.secao === "base") {
        if (q.id === "queixa") {
          if (isRetorno) newBaseAnt.queixaAnterior = q.resposta_anterior || "";
          spState.triagemAtual.queixaAtual = q.resposta_atual || "";
          spState.triagemAtual.statusBlocos.queixa = q.status_diff === "alterado" ? "alterar" : "mantem";
        } else if (q.id === "medicamentos" || q.id === "alergias" || q.id === "condicoesCronicas") {
          if (isRetorno) newBaseAnt[q.id] = parseListText(q.resposta_anterior);
          spState.triagemAtual[q.id] = parseListText(q.resposta_atual);
          spState.triagemAtual.statusBlocos[q.id] = q.status_diff === "alterado" ? "alterar" : "mantem";
        }
      } else {
        newPerguntasConfig.push({
          id: q.id,
          label: q.pergunta,
          tipo: q.tipo_campo || "text",
          opcoes: Array.isArray(q.opcoes) ? q.opcoes.slice() : [],
          respostaAnterior: isRetorno ? (q.resposta_anterior || "") : "",
          regraRisco: q.regraRisco || null
        });
        newRespostasEsp[q.id] = q.resposta_atual || "";
        newStatusPerg[q.id] = q.status_diff === "alterado" ? "alterar" : "mantem";
      }
    }

    spState.baseAnterior = newBaseAnt;
    if (newPerguntasConfig.length > 0) {
      spState.perguntasConfig = newPerguntasConfig;
    }
    spState.triagemAtual.respostasEspecificas = newRespostasEsp;
    spState.triagemAtual.statusPerguntas = newStatusPerg;
    spState.prontuarioEditado = null;

    notify();
    return true;
  }

  function getClinicConfig() {
    if (!state.clinicConfig) {
      state.clinicConfig = { whatsapp: "5511999999999", email: "recepcao@clinicaexemplo.com.br" };
    }
    return state.clinicConfig;
  }

  function updateClinicConfig(partial, options) {
    var cfg = getClinicConfig();
    if (partial && typeof partial === "object") {
      if (partial.whatsapp !== undefined) cfg.whatsapp = String(partial.whatsapp);
      if (partial.email !== undefined) cfg.email = String(partial.email);
    }
    if (options && options.silent) {
      safeSave(state);
    } else {
      notify();
    }
  }

  function importTriagemFromResponsePayload(parsedResponse, sourceLabel) {
    if (!parsedResponse || !Array.isArray(parsedResponse.r)) return false;
    if (parsedResponse.e && getSpecialtyById(parsedResponse.e)) {
      state.activeSpecialtyId = parsedResponse.e;
    }
    var sp = getCurrentSpecialty();
    var spState = getCurrentSpecialtyState();
    if (!sp || !spState) return false;

    var isRetorno = parsedResponse.md === "r";
    spState.modoTriagem = isRetorno ? "retorno" : "primeira";
    spState.triagemImportadaMeta = {
      pacienteNome: (parsedResponse.p && parsedResponse.p.n) || sp.paciente.nome,
      pacienteIdade: (parsedResponse.p && parsedResponse.p.i) || sp.paciente.idade,
      modo: isRetorno ? "retorno" : "primeira_consulta",
      dataReferencia: parsedResponse.dt || "",
      origem: sourceLabel || "Resposta colada (WhatsApp / E-mail)"
    };

    var newBaseAnt = deepClone(spState.baseAnterior || sp.triagemBaseAnterior);
    var existingById = {};
    var specList = sp.perguntasEspecificas || [];
    for (var s = 0; s < specList.length; s++) {
      existingById[specList[s].id] = deepClone(specList[s]);
    }
    var cfgList = Array.isArray(spState.perguntasConfig) ? spState.perguntasConfig : [];
    for (var c = 0; c < cfgList.length; c++) {
      existingById[cfgList[c].id] = deepClone(cfgList[c]);
    }

    var updatedConfig = cfgList.length > 0 ? deepClone(cfgList) : deepClone(specList);
    var configIndexById = {};
    for (var u = 0; u < updatedConfig.length; u++) {
      configIndexById[updatedConfig[u].id] = u;
    }

    var newRespostasEsp = {};
    var newStatusPerg = {};

    for (var i = 0; i < parsedResponse.r.length; i++) {
      var item = parsedResponse.r[i];
      var qid = item.i;
      var ant = String(item.a || "");
      var val = String(item.v || "");
      var isAlt = item.st === "alterado";

      if (qid === "queixa") {
        if (isRetorno) newBaseAnt.queixaAnterior = ant;
        spState.triagemAtual.queixaAtual = val;
        spState.triagemAtual.statusBlocos.queixa = isAlt ? "alterar" : "mantem";
      } else if (qid === "medicamentos" || qid === "alergias" || qid === "condicoesCronicas") {
        if (isRetorno) newBaseAnt[qid] = parseListText(ant);
        spState.triagemAtual[qid] = parseListText(val);
        spState.triagemAtual.statusBlocos[qid] = isAlt ? "alterar" : "mantem";
      } else {
        if (configIndexById[qid] !== undefined) {
          var targetQ = updatedConfig[configIndexById[qid]];
          if (isRetorno) targetQ.respostaAnterior = ant;
        } else {
          var refQ = existingById[qid];
          updatedConfig.push({
            id: qid,
            label: (refQ && refQ.label) || item.l || qid,
            tipo: (refQ && refQ.tipo) || "text",
            opcoes: (refQ && Array.isArray(refQ.opcoes)) ? refQ.opcoes.slice() : [],
            respostaAnterior: isRetorno ? ant : "",
            regraRisco: (refQ && refQ.regraRisco) || null
          });
          configIndexById[qid] = updatedConfig.length - 1;
        }
        newRespostasEsp[qid] = val;
        newStatusPerg[qid] = isAlt ? "alterar" : "mantem";
      }
    }

    spState.baseAnterior = newBaseAnt;
    spState.perguntasConfig = updatedConfig;
    spState.triagemAtual.respostasEspecificas = newRespostasEsp;
    spState.triagemAtual.statusPerguntas = newStatusPerg;
    spState.prontuarioEditado = null;

    notify();
    return true;
  }

  function prepareReturnFromCurrentConsultation() {
    var sp = getCurrentSpecialty();
    var spState = getCurrentSpecialtyState();
    if (!sp || !spState) return false;

    spState.baseAnterior = {
      queixaAnterior: spState.triagemAtual.queixaAtual || "",
      medicamentos: deepClone(spState.triagemAtual.medicamentos || []),
      alergias: deepClone(spState.triagemAtual.alergias || []),
      condicoesCronicas: deepClone(spState.triagemAtual.condicoesCronicas || [])
    };

    var perguntas = Array.isArray(spState.perguntasConfig) ? spState.perguntasConfig : [];
    var resps = spState.triagemAtual.respostasEspecificas || {};
    for (var i = 0; i < perguntas.length; i++) {
      var pid = perguntas[i].id;
      if (resps[pid] !== undefined) {
        perguntas[i].respostaAnterior = String(resps[pid] || "");
      }
    }

    spState.modoTriagem = "retorno";
    state.activeTab = "pre-consulta";
    notify();
    return true;
  }

  function resetDemo() {
    safeClear();
    var currentTheme = state.theme;
    var currentSpecialty = state.activeSpecialtyId;
    state = buildDefaultState();
    state.theme = currentTheme;
    state.activeSpecialtyId = currentSpecialty;
    notify();
  }

  global.AppState = {
    init: init,
    subscribe: subscribe,
    getState: getState,
    getSpecialties: getSpecialties,
    getSpecialtyById: getSpecialtyById,
    getCurrentSpecialty: getCurrentSpecialty,
    getCurrentSpecialtyState: getCurrentSpecialtyState,
    getClinicConfig: getClinicConfig,
    updateClinicConfig: updateClinicConfig,
    setActiveSpecialty: setActiveSpecialty,
    setActiveTab: setActiveTab,
    toggleTheme: toggleTheme,
    setModoTriagem: setModoTriagem,
    updateCurrentSpecialtyState: updateCurrentSpecialtyState,
    importTriagemFromCsvPayload: importTriagemFromCsvPayload,
    importTriagemFromResponsePayload: importTriagemFromResponsePayload,
    prepareReturnFromCurrentConsultation: prepareReturnFromCurrentConsultation,
    resetDemo: resetDemo
  };
})(window);
