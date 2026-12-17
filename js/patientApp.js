/* patientApp.js — Controlador exclusivo e 100% stateless de paciente.html (lê ?t=<token> -> carrega do Sheets -> envia direto) */
(function (global) {
  "use strict";

  var currentToken = "";
  var currentPayload = null;
  var currentRegistration = { id: "", n: "", sx: "", dn: "", end: "", esc: "", atv: "" };
  var currentAnswers = {}; // { [questionId]: string }
  var editStates = {}; // { [questionId]: "mantem" | "alterar" }
  var regEditStates = {}; // { [fieldKey]: "mantem" | "alterar" }
  var viewState = "loading"; // "loading" | "form" | "invalid" | "error" | "submitted"
  var viewMessage = "";
  var isSubmitting = false;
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

  function loadPayload(payload) {
    currentPayload = payload;
    currentAnswers = {};
    editStates = {};
    regEditStates = {};
    viewState = "form";
    viewMessage = "";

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

  function showInvalidTokenScreen() {
    currentPayload = null;
    viewState = "invalid";
    viewMessage = "Este link já foi preenchido ou expirou.";
    render();
  }

  function showErrorScreen(msg) {
    currentPayload = null;
    viewState = "error";
    viewMessage = msg || "Não foi possível carregar o formulário no momento.";
    render();
  }

  function loadFromQueryToken() {
    var search = String(global.location.search || "");
    var token = global.LinkCodec ? global.LinkCodec.extractTokenFromUrl(search) : "";
    if (!token) {
      showInvalidTokenScreen();
      return;
    }

    currentToken = token;
    viewState = "loading";
    viewMessage = "Carregando sua triagem de pré-consulta...";
    render();

    if (!global.SheetsClient || !global.SheetsClient.isConfigured()) {
      showErrorScreen(
        "O servidor de demonstração (Google Apps Script) ainda não está configurado em js/config.js."
      );
      return;
    }

    global.SheetsClient.getToken(token)
      .then(function (resp) {
        if (!resp || !resp.ok || !resp.data || !resp.data.payload) {
          showInvalidTokenScreen();
          return;
        }
        var payload = resp.data.payload;
        if (!payload.e && resp.data.especialidadeId) {
          payload.e = resp.data.especialidadeId;
        }
        if (!payload.md) {
          payload.md = resp.data.modo === "retorno" ? "r" : "1";
        }
        loadPayload(payload);
      })
      .catch(function (err) {
        showErrorScreen(
          (err && err.message) || "Não foi possível conectar ao servidor da clínica. Tente novamente."
        );
      });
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

  function buildSubmissionData() {
    var isRetorno = currentPayload.md === "r";
    var respostas = [];

    for (var i = 0; i < currentPayload.q.length; i++) {
      var q = currentPayload.q[i];
      var ant = String(q.a || "").trim();
      var val = String(currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "").trim();
      var st = "novo";

      if (isRetorno) {
        st = ant.toLowerCase() === val.toLowerCase() ? "mantido" : "alterado";
      }

      respostas.push({
        id: q.i,
        secao: q.s === "b" ? "base" : "especifica",
        pergunta: q.l,
        tipo: q.t || "text",
        opcoes: Array.isArray(q.o) ? q.o.slice() : [],
        valorAnterior: isRetorno ? ant : "",
        valorAtual: currentAnswers[q.i] !== undefined ? currentAnswers[q.i] : "",
        status: st
      });
    }

    return {
      paciente: {
        nome: String(currentRegistration.n || "").trim(),
        dataNascimento: String(currentRegistration.dn || "").trim(),
        endereco: String(currentRegistration.end || "").trim(),
        escolaOuOcupacao: String(currentRegistration.esc || "").trim(),
        atividades: String(currentRegistration.atv || "").trim()
      },
      respostas: respostas
    };
  }

  function handleSubmitTriage() {
    if (isSubmitting) return;
    if (!validateRegistrationIfFirstConsult()) return;
    if (!global.SheetsClient || !global.SheetsClient.isConfigured()) {
      showToast("Endpoint do Google Apps Script não configurado em js/config.js.");
      return;
    }

    var data = buildSubmissionData();
    isSubmitting = true;
    render();

    global.SheetsClient.submitTriage(currentToken, data.paciente, data.respostas)
      .then(function () {
        isSubmitting = false;
        viewState = "submitted";
        viewMessage = "Triagem enviada com sucesso! Seus dados já estão disponíveis para o médico.";
        render();
      })
      .catch(function (err) {
        isSubmitting = false;
        var msg = (err && err.message) || "Erro ao enviar triagem.";
        if (msg === "token_invalido_ou_usado") {
          showInvalidTokenScreen();
          return;
        }
        render();
        showToast("Não foi possível enviar: " + msg);
      });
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
    if (!root) return;

    if (viewState === "loading") {
      root.innerHTML =
        '<div class="card stack" style="text-align:center;padding:32px 20px;">' +
          '<h2 class="card-title">Carregando formulário...</h2>' +
          '<p class="card-subtitle">' + escapeHtml(viewMessage) + '</p>' +
        '</div>';
      return;
    }

    if (viewState === "invalid") {
      root.innerHTML =
        '<div class="card stack" id="token-invalid-screen" style="text-align:center;padding:36px 20px;">' +
          '<h2 class="card-title">Link indisponível</h2>' +
          '<p class="card-subtitle" style="font-size:1rem;">Este link já foi preenchido ou expirou.</p>' +
        '</div>';
      return;
    }

    if (viewState === "error") {
      root.innerHTML =
        '<div class="card stack" style="text-align:center;padding:32px 20px;">' +
          '<h2 class="card-title">Não foi possível abrir o formulário</h2>' +
          '<p class="card-subtitle">' + escapeHtml(viewMessage) + '</p>' +
        '</div>';
      return;
    }

    if (viewState === "submitted") {
      root.innerHTML =
        '<div class="card stack" id="triage-submitted-screen" style="text-align:center;padding:36px 20px;">' +
          '<h2 class="card-title">Triagem enviada com sucesso!</h2>' +
          '<p class="card-subtitle">' + escapeHtml(viewMessage) + '</p>' +
          '<p class="demo-notice-inline">Este link descartável foi encerrado automaticamente após o envio.</p>' +
        '</div>';
      return;
    }

    if (!currentPayload) return;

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

    html += renderRegistrationSection(isRetorno);

    if (baseQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">2. Dados Gerais de Saúde</h3>';
      for (var b = 0; b < baseQuestions.length; b++) {
        html += renderQuestionField(baseQuestions[b], isRetorno);
      }
      html += '</div>';
    }

    if (specQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">3. Perguntas da Consulta</h3>';
      for (var s = 0; s < specQuestions.length; s++) {
        html += renderQuestionField(specQuestions[s], isRetorno);
      }
      html += '</div>';
    }

    html +=
      '<div class="card stack">' +
        '<h3 class="card-title">Enviar Triagem</h3>' +
        '<p class="card-subtitle">Seus dados não ficam salvos neste navegador. Ao enviar, a triagem é encaminhada diretamente para a clínica e este link é invalidado.</p>' +
        '<p class="demo-notice-inline" role="note">Formulário demonstrativo: preencha apenas com dados fictícios.</p>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="submit-triage"' + (isSubmitting ? ' disabled' : '') + '>' +
            (isSubmitting ? 'Enviando...' : 'Enviar') +
          '</button>' +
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

    // Bind events — Inputs de perguntas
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

    // Bind event — Enviar Triagem
    var submitBtn = root.querySelector('[data-action="submit-triage"]');
    if (submitBtn) {
      submitBtn.addEventListener("click", handleSubmitTriage);
    }
  }

  function bootstrap() {
    var themeBtn = document.getElementById("btn-patient-theme");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
      });
    }

    loadFromQueryToken();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
