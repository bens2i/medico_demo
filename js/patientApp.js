/* patientApp.js — Controlador exclusivo e 100% stateless de paciente.html (lê #d=... -> preenche -> envia via WhatsApp/E-mail) */
(function (global) {
  "use strict";

  var currentPayload = null;
  var currentAnswers = {}; // { [questionId]: string }
  var editStates = {}; // { [questionId]: "mantem" | "alterar" }
  var isDemoFallback = false;
  var demoNoticeReason = "";
  var currentTheme = "light";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function fallbackCopyText(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text, successMsg) {
    var msg = successMsg || "Resposta copiada!";
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        navigator.clipboard.writeText(text).then(
          function () {
            showToast(msg);
          },
          function () {
            if (fallbackCopyText(text)) showToast(msg);
            else showToast("Não foi possível copiar automaticamente. Copie o texto manualmente.");
          }
        );
        return;
      } catch (e) {
        // fallback
      }
    }
    if (fallbackCopyText(text)) {
      showToast(msg);
    } else {
      showToast("Não foi possível copiar automaticamente. Copie o texto manualmente.");
    }
  }

  function getSpecialtyById(id) {
    var list = Array.isArray(global.SPECIALTIES_DATA) ? global.SPECIALTIES_DATA : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || null;
  }

  function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    var btn = document.getElementById("btn-patient-theme");
    if (btn) {
      btn.textContent = currentTheme === "dark" ? "Tema Claro" : "Tema Escuro";
    }
  }

  function loadPayload(payload, demoFlag, reason) {
    currentPayload = payload;
    currentAnswers = {};
    editStates = {};
    isDemoFallback = Boolean(demoFlag);
    demoNoticeReason = reason || "";

    var isRetorno = payload && payload.md === "r";
    var questions = (payload && payload.q) || [];
    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var prev = String(q.a || "");
      var hasPrev = isRetorno && prev.trim() !== "";
      currentAnswers[q.i] = hasPrev ? prev : "";
      editStates[q.i] = hasPrev ? "mantem" : "alterar";
    }
    render();
  }

  function loadDefaultDemoPayload(reason) {
    var sp = getSpecialtyById("clinica_geral");
    if (!sp || !global.LinkCodec) return;
    var payload = global.LinkCodec.buildLinkPayloadFromState(
      sp,
      null,
      "retorno",
      { whatsapp: "5511999999999", email: "recepcao@clinicaexemplo.com.br" }
    );
    loadPayload(payload, true, reason || "Você acessou esta página diretamente sem um link personalizado da clínica. Exibindo formulário de demonstração.");
  }

  function loadFromLocationHash() {
    var hash = String(global.location.hash || "");
    if (hash && hash.indexOf("d=") !== -1 && global.LinkCodec) {
      try {
        var decoded = global.LinkCodec.decodeLinkPayload(hash);
        loadPayload(decoded, false, "");
        return;
      } catch (e) {
        loadDefaultDemoPayload("Não foi possível ler os parâmetros do link recebido. Exibindo formulário de demonstração.");
        return;
      }
    }
    loadDefaultDemoPayload();
  }

  function buildCurrentResponseObject() {
    if (!currentPayload || !global.LinkCodec) return null;
    var isRetorno = currentPayload.md === "r";
    var rows = [];

    for (var i = 0; i < currentPayload.q.length; i++) {
      var q = currentPayload.q[i];
      var ant = String(q.a || "").trim();
      var val = String(currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "").trim();
      var st = "novo";

      if (isRetorno) {
        if (!ant && val) {
          st = "alterado";
        } else if (ant.toLowerCase() === val.toLowerCase()) {
          st = "mantido";
        } else {
          st = "alterado";
        }
      } else {
        st = val ? "novo" : "pendente";
      }

      rows.push({
        i: q.i,
        l: q.l,
        a: q.a || "",
        v: currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "",
        st: st
      });
    }

    var sp = getSpecialtyById(currentPayload.e);
    var spName = (sp && sp.id === currentPayload.e) ? sp.nome : currentPayload.e;
    return global.LinkCodec.buildResponseMessage(currentPayload, rows, spName);
  }

  function updateLimitWarningIfPresent() {
    var warnEl = document.getElementById("patient-wa-limit-warning");
    if (!warnEl) return;
    var built = buildCurrentResponseObject();
    if (built && built.exceedsWaLimit) {
      warnEl.hidden = false;
    } else {
      warnEl.hidden = true;
    }
  }

  function renderQuestionField(q, isRetorno) {
    var prev = String(q.a || "");
    var hasPrev = isRetorno && prev.trim() !== "";
    var st = editStates[q.i] || (hasPrev ? "mantem" : "alterar");
    var editing = !hasPrev || st === "alterar";
    var val = currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "";

    var html = '<div class="form-group">';
    html += '<label class="form-label" for="pq-' + escapeHtml(q.i) + '">' + escapeHtml(q.l) + '</label>';

    if (hasPrev && !editing) {
      html +=
        '<div class="prev-value-box">' +
          '<strong>Registrado na última consulta:</strong><br>' +
          escapeHtml(val || prev).replace(/\n/g, "<br>") +
        '</div>';
    } else if (q.t === "select") {
      html += '<select id="pq-' + escapeHtml(q.i) + '" class="form-select" data-pq-id="' + escapeHtml(q.i) + '">';
      html += '<option value="">Selecione uma opção...</option>';
      for (var o = 0; o < q.o.length; o++) {
        var opt = q.o[o];
        html += '<option value="' + escapeHtml(opt) + '"' + (opt === val ? ' selected' : '') + '>' + escapeHtml(opt) + '</option>';
      }
      html += '</select>';
    } else if (q.t === "radio") {
      html += '<div class="radio-group">';
      for (var r = 0; r < q.o.length; r++) {
        var ropt = q.o[r];
        html +=
          '<label class="radio-option">' +
            '<input type="radio" name="pq-' + escapeHtml(q.i) + '" value="' + escapeHtml(ropt) + '" data-pq-id="' + escapeHtml(q.i) + '"' + (ropt === val ? ' checked' : '') + '>' +
            '<span>' + escapeHtml(ropt) + '</span>' +
          '</label>';
      }
      html += '</div>';
    } else if (q.t === "textarea" || q.t === "list") {
      html +=
        '<textarea id="pq-' + escapeHtml(q.i) + '" class="form-textarea" data-pq-id="' + escapeHtml(q.i) + '" placeholder="Digite sua resposta...">' +
          escapeHtml(val) +
        '</textarea>';
    } else {
      html +=
        '<input type="text" id="pq-' + escapeHtml(q.i) + '" class="form-control" data-pq-id="' + escapeHtml(q.i) + '" value="' + escapeHtml(val) + '" placeholder="Digite sua resposta...">';
    }

    if (hasPrev) {
      html +=
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-sm ' + (st === "mantem" ? 'btn-primary' : 'btn-secondary') + '" ' +
            'data-action="toggle-pq" data-pq-id="' + escapeHtml(q.i) + '" data-status="mantem">Mantém igual</button>' +
          '<button type="button" class="btn btn-sm ' + (st === "alterar" ? 'btn-change' : 'btn-secondary') + '" ' +
            'data-action="toggle-pq" data-pq-id="' + escapeHtml(q.i) + '" data-status="alterar">Alterar</button>' +
        '</div>';
    }

    html += '</div>';
    return html;
  }

  function render() {
    var root = document.getElementById("patient-app-root");
    if (!root || !currentPayload) return;

    var isRetorno = currentPayload.md === "r";
    var sp = getSpecialtyById(currentPayload.e);
    var spName = (sp && sp.id === currentPayload.e) ? sp.nome : currentPayload.e;

    var titleEl = document.getElementById("patient-clinic-title");
    var subEl = document.getElementById("patient-clinic-subtitle");
    if (titleEl) titleEl.textContent = currentPayload.c || "Pré-Consulta do Paciente";
    if (subEl) {
      subEl.textContent =
        (spName || "Consulta") +
        (currentPayload.m ? " • " + currentPayload.m : "");
    }

    var baseQuestions = [];
    var specQuestions = [];
    for (var i = 0; i < currentPayload.q.length; i++) {
      if (currentPayload.q[i].s === "b") {
        baseQuestions.push(currentPayload.q[i]);
      } else {
        specQuestions.push(currentPayload.q[i]);
      }
    }

    var builtPreview = buildCurrentResponseObject();
    var showLimitWarn = Boolean(builtPreview && builtPreview.exceedsWaLimit);

    var html = '<div class="stack">';

    if (isDemoFallback) {
      html +=
        '<div class="callout-info" role="note">' +
          '<strong>Modo Demonstração</strong>' +
          escapeHtml(demoNoticeReason) +
        '</div>';
    }

    // Cabeçalho da triagem do paciente
    html +=
      '<div class="card">' +
        '<div class="card-header" style="margin-bottom:0;">' +
          '<div>' +
            '<h2 class="card-title">Olá, ' + escapeHtml((currentPayload.p && currentPayload.p.n) || "Paciente") + '!</h2>' +
            '<p class="card-subtitle">' +
              (isRetorno
                ? 'Modo <strong>Retorno / Remarcação</strong> — confirme se seus dados continuam iguais ou clique em <strong>Alterar</strong> apenas no que mudou.'
                : 'Modo <strong>1ª Consulta</strong> — preencha os campos abaixo para agilizar seu atendimento.') +
            '</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Seção 1: Dados Gerais
    if (baseQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">1. Dados Gerais de Saúde</h3>';
      for (var b = 0; b < baseQuestions.length; b++) {
        html += renderQuestionField(baseQuestions[b], isRetorno);
      }
      html += '</div>';
    }

    // Seção 2: Perguntas da Consulta
    if (specQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">2. Perguntas da Consulta</h3>';
      for (var s = 0; s < specQuestions.length; s++) {
        html += renderQuestionField(specQuestions[s], isRetorno);
      }
      html += '</div>';
    }

    // Card final de envio direto (WhatsApp / E-mail / Copiar)
    html +=
      '<div class="card stack">' +
        '<h3 class="card-title">Finalizar e Enviar à Clínica</h3>' +
        '<p class="card-subtitle">Suas respostas não ficam salvas neste navegador. Escolha abaixo como prefere enviar diretamente para a recepção.</p>' +
        '<div id="patient-wa-limit-warning" class="callout-info" role="note"' + (showLimitWarn ? '' : ' hidden') + '>' +
          '<strong>Mensagem longa para abertura direta no WhatsApp:</strong>' +
          'Como o texto ultrapassou o limite recomendado de 1.800 caracteres para links diretos, recomendamos clicar em <strong>Copiar Mensagem Completa</strong> e colar diretamente na conversa do WhatsApp da clínica.' +
        '</div>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="send-whatsapp">Enviar Respostas via WhatsApp</button>' +
          '<button type="button" class="btn btn-secondary" data-action="send-email">Enviar por E-mail</button>' +
          '<button type="button" class="btn btn-change" data-action="copy-response">' +
            (showLimitWarn ? 'Copiar Mensagem Completa' : 'Copiar Resposta') +
          '</button>' +
        '</div>' +
      '</div>';

    html += '</div>';
    root.innerHTML = html;

    // Bind events — Mantém igual / Alterar
    var toggleBtns = root.querySelectorAll('[data-action="toggle-pq"]');
    for (var tb = 0; tb < toggleBtns.length; tb++) {
      toggleBtns[tb].addEventListener("click", function () {
        var qid = this.getAttribute("data-pq-id");
        var st = this.getAttribute("data-status");
        editStates[qid] = st;
        if (st === "mantem") {
          for (var idx = 0; idx < currentPayload.q.length; idx++) {
            if (currentPayload.q[idx].i === qid) {
              currentAnswers[qid] = currentPayload.q[idx].a || "";
              break;
            }
          }
        }
        render();
      });
    }

    // Bind events — Inputs (sem re-render para não perder foco)
    var inputs = root.querySelectorAll("[data-pq-id]");
    for (var k = 0; k < inputs.length; k++) {
      var el = inputs[k];
      if (el.tagName === "BUTTON") continue;
      var evName = (el.tagName === "TEXTAREA" || el.type === "text") ? "input" : "change";
      el.addEventListener(evName, function () {
        var qid = this.getAttribute("data-pq-id");
        currentAnswers[qid] = this.value;
        updateLimitWarningIfPresent();
      });
    }

    // Bind events — Envio WhatsApp / E-mail / Copiar
    var waBtn = root.querySelector('[data-action="send-whatsapp"]');
    if (waBtn) {
      waBtn.addEventListener("click", function () {
        var built = buildCurrentResponseObject();
        if (!built) return;
        if (built.exceedsWaLimit) {
          copyText(built.text, "Mensagem longa copiada! Cole diretamente na conversa do WhatsApp da clínica.");
        }
        var waUrl = global.LinkCodec.buildWhatsAppUrl(currentPayload.w, built.text);
        global.open(waUrl, "_blank", "noopener");
      });
    }

    var emailBtn = root.querySelector('[data-action="send-email"]');
    if (emailBtn) {
      emailBtn.addEventListener("click", function () {
        var built = buildCurrentResponseObject();
        if (!built) return;
        var pacNome = (currentPayload.p && currentPayload.p.n) || "Paciente";
        var subject = "Pré-Consulta Respondida — " + pacNome;
        var mailUrl = global.LinkCodec.buildMailtoUrl(currentPayload.em, subject, built.text);
        global.location.href = mailUrl;
      });
    }

    var copyBtn = root.querySelector('[data-action="copy-response"]');
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var built = buildCurrentResponseObject();
        if (!built) return;
        copyText(built.text, "Resposta completa copiada! Agora basta colar no WhatsApp ou E-mail da clínica.");
      });
    }
  }

  function bootstrap() {
    var themeBtn = document.getElementById("btn-patient-theme");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
      });
    }

    global.addEventListener("hashchange", loadFromLocationHash);
    loadFromLocationHash();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
