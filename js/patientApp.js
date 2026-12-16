/* patientApp.js — Controlador exclusivo e 100% stateless de paciente.html (lê #d=... -> preenche -> envia via WhatsApp/E-mail) */
(function (global) {
  "use strict";

  var currentPayload = null;
  var currentRegistration = { id: "", n: "", sx: "", dn: "", end: "", esc: "", atv: "" };
  var currentAnswers = {}; // { [questionId]: string }
  var editStates = {}; // { [questionId]: "mantem" | "alterar" }
  var regEditStates = {}; // { [fieldKey]: "mantem" | "alterar" }
  var isDemoFallback = false;
  var demoNoticeReason = "";
  var lastDownloadedFilename = "";
  var currentTheme = "light";

  var REG_FIELDS = [
    { key: "n", label: "Nome completo", placeholder: "Digite seu nome completo", required: true },
    { key: "dn", label: "Data de nascimento", placeholder: "DD/MM/AAAA (ex: 18/07/2021)", required: true },
    { key: "end", label: "Endereço", placeholder: "Rua, número, complemento, bairro e cidade", required: true },
    { key: "esc", label: "Escola onde estuda (ou ocupação)", placeholder: "Ex: Escola Girassol (2º ano) ou Analista Financeira", required: true },
    { key: "atv", label: "Atividades que pratica", placeholder: "Ex: Natação 2x/semana, futebol, caminhada", required: true }
  ];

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
    regEditStates = {};
    isDemoFallback = Boolean(demoFlag);
    demoNoticeReason = reason || "";

    var isRetorno = payload && payload.md === "r";
    var p = (payload && payload.p) || {};
    currentRegistration = {
      id: String(p.id || ""),
      n: String(p.n || ""),
      sx: String(p.sx || ""),
      dn: String(p.dn || ""),
      end: String(p.end || ""),
      esc: String(p.esc || ""),
      atv: String(p.atv || "")
    };

    for (var f = 0; f < REG_FIELDS.length; f++) {
      var key = REG_FIELDS[f].key;
      var hasPrevReg = isRetorno && String(currentRegistration[key] || "").trim() !== "";
      regEditStates[key] = hasPrevReg ? "mantem" : "alterar";
    }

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

  function validateRegistrationIfFirstConsult() {
    if (!currentPayload || currentPayload.md === "r") return true;
    for (var i = 0; i < REG_FIELDS.length; i++) {
      var f = REG_FIELDS[i];
      if (f.required && !String(currentRegistration[f.key] || "").trim()) {
        showToast("Por favor, preencha o campo obrigatório: " + f.label + ".");
        var el = document.getElementById("reg-" + f.key);
        if (el) el.focus();
        return false;
      }
    }
    return true;
  }

  function buildCurrentTriageJson() {
    if (!currentPayload || !global.LinkCodec) return null;
    var isRetorno = currentPayload.md === "r";
    var answers = [];

    for (var i = 0; i < currentPayload.q.length; i++) {
      var q = currentPayload.q[i];
      var ant = String(q.a || "").trim();
      var val = String(currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "").trim();
      var st = "novo";

      if (isRetorno) {
        st = ant.toLowerCase() === val.toLowerCase() ? "mantido" : "alterado";
      }

      answers.push({
        id: q.i,
        secao: q.s === "b" ? "base" : "especifica",
        pergunta: q.l,
        tipo: q.t || "text",
        opcoes: Array.isArray(q.o) ? q.o.slice() : [],
        valorAnterior: q.a || "",
        valorAtual: currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "",
        status: st
      });
    }

    var sp = getSpecialtyById(currentPayload.e);
    var spName = (sp && sp.id === currentPayload.e) ? sp.nome : currentPayload.e;
    return global.LinkCodec.buildTriageJsonPayload(currentPayload, answers, spName, currentRegistration);
  }

  function handleSendTriageJson() {
    if (!validateRegistrationIfFirstConsult()) return;
    var triageJson = buildCurrentTriageJson();
    if (!triageJson) return;

    var filename = global.LinkCodec.buildTriageJsonFilename(triageJson.paciente.nome, triageJson.dataEnvio);
    var jsonStr = JSON.stringify(triageJson, null, 2);

    function triggerDownloadFallback() {
      global.LinkCodec.downloadTriageJson(filename, jsonStr);
      lastDownloadedFilename = filename;
      var box = document.getElementById("patient-json-fallback-box");
      var nameEl = document.getElementById("patient-json-filename");
      if (nameEl) nameEl.textContent = filename;
      if (box) box.hidden = false;
      showToast("Arquivo " + filename + " baixado! Anexe-o no WhatsApp ou E-mail da clínica.");
    }

    try {
      if (typeof File === "function" && navigator.share && navigator.canShare) {
        var jsonFile = new File([jsonStr], filename, { type: "application/json" });
        if (navigator.canShare({ files: [jsonFile] })) {
          navigator.share({
            title: "Triagem Pré-Consulta (" + (triageJson.paciente.nome || "Paciente") + ")",
            text: "Segue o arquivo .json preenchido da minha triagem pré-consulta.",
            files: [jsonFile]
          }).then(function () {
            showToast("Arquivo .json compartilhado com sucesso!");
          }).catch(function () {
            triggerDownloadFallback();
          });
          return;
        }
      }
    } catch (e) {
      // fallback para download automático
    }

    triggerDownloadFallback();
  }

  function renderRegistrationSection(isRetorno) {
    var html = '<div class="card stack">';
    html +=
      '<div class="card-header" style="margin-bottom:0;">' +
        '<div>' +
          '<h3 class="card-title">1. Dados do Paciente</h3>' +
          '<p class="card-subtitle">' +
            (isRetorno
              ? 'Confirme seus dados cadastrais ou clique em <strong>Alterar</strong> se algo mudou desde a última consulta.'
              : 'Preencha todos os campos cadastrais abaixo para abrir sua ficha de 1ª consulta.') +
          '</p>' +
        '</div>' +
      '</div>';

    for (var i = 0; i < REG_FIELDS.length; i++) {
      var f = REG_FIELDS[i];
      var prevVal = String((currentPayload.p && currentPayload.p[f.key]) || "");
      var hasPrev = isRetorno && prevVal.trim() !== "";
      var st = regEditStates[f.key] || (hasPrev ? "mantem" : "alterar");
      var editing = !hasPrev || st === "alterar";
      var curVal = currentRegistration[f.key] || "";

      html += '<div class="form-group">';
      html += '<label class="form-label" for="reg-' + f.key + '">' + escapeHtml(f.label) + (isRetorno ? '' : ' *') + '</label>';

      if (hasPrev && !editing) {
        html +=
          '<div class="prev-value-box">' +
            '<strong>Cadastrado anteriormente:</strong><br>' +
            escapeHtml(curVal || prevVal) +
          '</div>';
      } else {
        html +=
          '<input type="text" id="reg-' + f.key + '" class="form-control" data-reg-key="' + f.key + '" ' +
            'value="' + escapeHtml(curVal) + '" placeholder="' + escapeHtml(f.placeholder) + '"' +
            (!isRetorno && f.required ? ' required' : '') + '>';
      }

      if (hasPrev) {
        html +=
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-sm ' + (st === "mantem" ? 'btn-ok' : 'btn-secondary') + '" ' +
              'data-action="toggle-reg" data-reg-key="' + f.key + '" data-status="mantem">Mantém igual</button>' +
            '<button type="button" class="btn btn-sm ' + (st === "alterar" ? 'btn-change' : 'btn-secondary') + '" ' +
              'data-action="toggle-reg" data-reg-key="' + f.key + '" data-status="alterar">Alterar</button>' +
          '</div>';
      }
      html += '</div>';
    }

    html += '</div>';
    return html;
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
          '<button type="button" class="btn btn-sm ' + (st === "mantem" ? 'btn-ok' : 'btn-secondary') + '" ' +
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

    var html = '<div class="stack">';

    if (isDemoFallback) {
      html +=
        '<div class="callout-info" role="note">' +
          '<strong>Modo Demonstração</strong>' +
          escapeHtml(demoNoticeReason) +
        '</div>';
    }

    // Cabeçalho da triagem do paciente
    var saudacaoNome = currentRegistration.n ? (", " + currentRegistration.n) : "";
    html +=
      '<div class="card">' +
        '<div class="card-header" style="margin-bottom:0;">' +
          '<div>' +
            '<h2 class="card-title">Olá' + escapeHtml(saudacaoNome) + '!</h2>' +
            '<p class="card-subtitle">' +
              (isRetorno
                ? 'Modo <strong>Retorno / Remarcação</strong> — confirme se seus dados continuam iguais ou clique em <strong>Alterar</strong> apenas no que mudou.'
                : 'Modo <strong>1ª Consulta</strong> — preencha seus dados cadastrais e as perguntas abaixo para agilizar seu atendimento.') +
            '</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Seção 1: Dados do Paciente (5 campos obrigatórios na 1ª Consulta / Mantém igual vs Alterar no Retorno)
    html += renderRegistrationSection(isRetorno);

    // Seção 2: Dados Gerais de Saúde
    if (baseQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">2. Dados Gerais de Saúde</h3>';
      for (var b = 0; b < baseQuestions.length; b++) {
        html += renderQuestionField(baseQuestions[b], isRetorno);
      }
      html += '</div>';
    }

    // Seção 3: Perguntas da Consulta
    if (specQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">3. Perguntas da Consulta</h3>';
      for (var s = 0; s < specQuestions.length; s++) {
        html += renderQuestionField(specQuestions[s], isRetorno);
      }
      html += '</div>';
    }

    // Card final de geração/envio do arquivo .json (Web Share API no mobile + Download fallback no desktop)
    var waDirectUrl = global.LinkCodec.buildWhatsAppUrl(
      currentPayload.w,
      "Olá! Segue em anexo o arquivo .json da minha triagem pré-consulta."
    );
    var mailDirectUrl = global.LinkCodec.buildMailtoUrl(
      currentPayload.em,
      "Triagem Pré-Consulta — " + (currentRegistration.n || "Paciente"),
      "Olá! Segue em anexo o arquivo .json da minha triagem pré-consulta."
    );

    html +=
      '<div class="card stack">' +
        '<h3 class="card-title">Finalizar e Enviar Triagem (.json)</h3>' +
        '<p class="card-subtitle">Seus dados não ficam salvos neste navegador. Ao clicar abaixo, geramos o arquivo <strong>.json</strong> da sua triagem para envio direto à clínica.</p>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="send-triage-json">Finalizar e Enviar Triagem (.json)</button>' +
        '</div>' +
        '<div id="patient-json-fallback-box" class="callout-info stack" role="note"' + (lastDownloadedFilename ? '' : ' hidden') + '>' +
          '<div>' +
            '<strong>Arquivo salvo no seu dispositivo: <span id="patient-json-filename">' + escapeHtml(lastDownloadedFilename) + '</span></strong>' +
            'Agora basta anexar este arquivo <strong>.json</strong> na conversa da clínica:' +
          '</div>' +
          '<div class="block-actions" style="margin-top:4px;">' +
            '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(waDirectUrl) + '" target="_blank" rel="noopener">Abrir WhatsApp da Clínica</a>' +
            '<a class="btn btn-secondary btn-sm" href="' + escapeHtml(mailDirectUrl) + '">Abrir E-mail da Clínica</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    html += '</div>';
    root.innerHTML = html;

    // Bind events — Cadastro (Mantém igual / Alterar)
    var regToggleBtns = root.querySelectorAll('[data-action="toggle-reg"]');
    for (var rt = 0; rt < regToggleBtns.length; rt++) {
      regToggleBtns[rt].addEventListener("click", function () {
        var key = this.getAttribute("data-reg-key");
        var st = this.getAttribute("data-status");
        regEditStates[key] = st;
        if (st === "mantem" && currentPayload.p) {
          currentRegistration[key] = String(currentPayload.p[key] || "");
        }
        render();
      });
    }

    var regInputs = root.querySelectorAll("input[data-reg-key]");
    for (var ri = 0; ri < regInputs.length; ri++) {
      regInputs[ri].addEventListener("input", function () {
        var key = this.getAttribute("data-reg-key");
        currentRegistration[key] = this.value;
      });
    }

    // Bind events — Perguntas (Mantém igual / Alterar)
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

    // Bind events — Inputs de perguntas (sem re-render para não perder foco)
    var inputs = root.querySelectorAll("[data-pq-id]");
    for (var k = 0; k < inputs.length; k++) {
      var el = inputs[k];
      if (el.tagName === "BUTTON") continue;
      var evName = (el.tagName === "TEXTAREA" || el.type === "text") ? "input" : "change";
      el.addEventListener(evName, function () {
        var qid = this.getAttribute("data-pq-id");
        currentAnswers[qid] = this.value;
      });
    }

    // Bind event — Finalizar e Enviar Triagem (.json)
    var sendJsonBtn = root.querySelector('[data-action="send-triage-json"]');
    if (sendJsonBtn) {
      sendJsonBtn.addEventListener("click", handleSendTriageJson);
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
