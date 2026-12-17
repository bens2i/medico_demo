/* configTriagem.js — Aba 1 (Médico): 1º Contatos + Editor de Perguntas -> 2º Gerar Link Descartável (?t=<token>) */
(function (global) {
  "use strict";

  var editingIdx = -1;
  var showAddForm = false;
  var generatedToken = "";
  var generatedLink = "";
  var generatedWaMsg = "";
  var isGenerating = false;
  var generateError = "";
  var sheetsTriagesCache = [];
  var sheetsTriagesLoaded = false;
  var selectedSheetTriageId = "";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getPatientPageUrl() {
    try {
      var href = global.location.href.split("#")[0].split("?")[0];
      var base = href.substring(0, href.lastIndexOf("/") + 1);
      return base + "paciente.html";
    } catch (e) {
      return "./paciente.html";
    }
  }

  function findSelectedSheetTriage() {
    if (!selectedSheetTriageId) return null;
    for (var i = 0; i < sheetsTriagesCache.length; i++) {
      if (sheetsTriagesCache[i].triagemId === selectedSheetTriageId) {
        return sheetsTriagesCache[i];
      }
    }
    return null;
  }

  function buildPayloadForToken(sp, spState, modo, clinicConfig, selectedPatient) {
    var sheetTriage = modo === "retorno" ? findSelectedSheetTriage() : null;
    if (sheetTriage) {
      return global.LinkCodec.buildReturnPayloadFromTriage(sheetTriage, sp, spState, clinicConfig);
    }
    return global.LinkCodec.buildLinkPayloadFromState(sp, spState, modo, clinicConfig, selectedPatient);
  }

  function buildReceptionMessage(sp, directLink, modo, selectedPatient) {
    var isRetorno = modo === "retorno";
    var pacNome = "paciente";
    var sheetTriage = isRetorno ? findSelectedSheetTriage() : null;
    if (isRetorno) {
      if (sheetTriage && sheetTriage.pacienteNome) {
        pacNome = sheetTriage.pacienteNome;
      } else if (selectedPatient && selectedPatient.nome) {
        pacNome = selectedPatient.nome;
      }
    }
    return (
      "Olá" + (isRetorno ? (", " + pacNome) : "") + "! Tudo bem? 😊\n" +
      "Aqui é da recepção da *" + sp.clinicaFicticia + "*.\n" +
      (isRetorno
        ? "Para agilizar seu retorno de *" + sp.nome + "* com *" + sp.medicoFicticio + "*, preparamos o link abaixo com seus dados anteriores. Basta confirmar o que continua igual ou alterar apenas o que mudou (leva menos de 1 minuto):\n\n"
        : "Para agilizar sua 1ª consulta de *" + sp.nome + "* com *" + sp.medicoFicticio + "*, preencha sua pré-consulta pelo link abaixo:\n\n") +
      "👉 Clique aqui para preencher o formulário:\n" +
      directLink + "\n\n" +
      "Ao finalizar, clique em *Enviar* para devolver sua triagem diretamente para a clínica!"
    );
  }

  function parsePipeList(str) {
    return String(str || "")
      .split("|")
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function renderQuestionForm(prefix, qData, submitLabel) {
    var q = qData || {
      label: "",
      tipo: "radio",
      opcoes: ["Não", "Sim"],
      regraRisco: null
    };
    var opcoesStr = Array.isArray(q.opcoes) ? q.opcoes.join(" | ") : "";
    var gatilhosStr = (q.regraRisco && Array.isArray(q.regraRisco.gatilhos))
      ? q.regraRisco.gatilhos.join(" | ")
      : "";
    var nivel = (q.regraRisco && q.regraRisco.nivel) || "moderado";
    var manejo = (q.regraRisco && q.regraRisco.orientacaoManejo) || "";

    return (
      '<div class="card card-change stack" style="margin-top:8px;">' +
        '<div class="form-group">' +
          '<label class="form-label" for="' + prefix + '-label">Texto da pergunta</label>' +
          '<input type="text" id="' + prefix + '-label" class="form-control" value="' + escapeHtml(q.label) + '" placeholder="Ex: Teve dor no peito aos esforços?">' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="form-group">' +
            '<label class="form-label" for="' + prefix + '-tipo">Tipo de campo</label>' +
            '<select id="' + prefix + '-tipo" class="form-select">' +
              '<option value="radio"' + (q.tipo === "radio" ? " selected" : "") + '>Múltipla escolha (Radio)</option>' +
              '<option value="select"' + (q.tipo === "select" ? " selected" : "") + '>Lista suspensa (Select)</option>' +
              '<option value="text"' + (q.tipo === "text" ? " selected" : "") + '>Texto curto</option>' +
              '<option value="textarea"' + (q.tipo === "textarea" ? " selected" : "") + '>Texto longo</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="' + prefix + '-opcoes">Opções (separadas por |)</label>' +
            '<input type="text" id="' + prefix + '-opcoes" class="form-control" value="' + escapeHtml(opcoesStr) + '" placeholder="Ex: Não | Sim, leve | Sim, intensa">' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="form-group">' +
            '<label class="form-label" for="' + prefix + '-gatilhos">Gatilhos de risco — opcional (separados por |)</label>' +
            '<input type="text" id="' + prefix + '-gatilhos" class="form-control" value="' + escapeHtml(gatilhosStr) + '" placeholder="Ex: Sim, intensa | desmaio">' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="' + prefix + '-nivel">Nível do alerta</label>' +
            '<select id="' + prefix + '-nivel" class="form-select">' +
              '<option value="moderado"' + (nivel !== "alto" ? " selected" : "") + '>Atenção (Moderado)</option>' +
              '<option value="alto"' + (nivel === "alto" ? " selected" : "") + '>Risco Alto</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="' + prefix + '-manejo">Orientação de manejo (visível apenas para o médico)</label>' +
          '<input type="text" id="' + prefix + '-manejo" class="form-control" value="' + escapeHtml(manejo) + '" placeholder="Ex: Priorizar ECG e avaliar sinais de alarme.">' +
        '</div>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="' + prefix + '-save">' + escapeHtml(submitLabel) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="' + prefix + '-cancel">Cancelar</button>' +
        '</div>' +
      '</div>'
    );
  }

  function readQuestionForm(container, prefix, existingId, existingPrev) {
    var label = (container.querySelector("#" + prefix + "-label").value || "").trim();
    if (!label) return null;
    var tipo = container.querySelector("#" + prefix + "-tipo").value || "text";
    var opcoes = parsePipeList(container.querySelector("#" + prefix + "-opcoes").value);
    var gatilhos = parsePipeList(container.querySelector("#" + prefix + "-gatilhos").value);
    var nivel = container.querySelector("#" + prefix + "-nivel").value === "alto" ? "alto" : "moderado";
    var manejo = (container.querySelector("#" + prefix + "-manejo").value || "").trim();

    return {
      id: existingId || ("custom_" + Date.now()),
      label: label,
      tipo: tipo,
      opcoes: (tipo === "radio" || tipo === "select") ? (opcoes.length > 0 ? opcoes : ["Não", "Sim"]) : [],
      respostaAnterior: existingPrev || "",
      regraRisco: gatilhos.length > 0
        ? {
            gatilhos: gatilhos,
            nivel: nivel,
            orientacaoManejo: manejo || "Avaliar ponto de atenção durante a consulta."
          }
        : null
    };
  }

  function loadSheetsTriagesOnce(spId, container, ctx) {
    if (sheetsTriagesLoaded) return;
    if (!global.SheetsClient || !global.SheetsClient.isConfigured()) return;
    sheetsTriagesLoaded = true;
    global.SheetsClient.listTriages({ limit: 30, especialidadeId: spId })
      .then(function (list) {
        sheetsTriagesCache = list || [];
        render(container, ctx);
      })
      .catch(function () {
        // Silencioso no carregamento secundário; erro explícito aparece ao gerar link ou na Aba 2
      });
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var clinicConfig = global.AppState.getClinicConfig();
    var perguntas = Array.isArray(spState.perguntasConfig) ? spState.perguntasConfig : sp.perguntasEspecificas;
    var modo = spState.modoTriagem === "primeira" ? "primeira" : "retorno";
    var selectedPatient = global.AppState.getSelectedPatient(sp, spState);
    var sheetsConfigured = Boolean(global.SheetsClient && global.SheetsClient.isConfigured());

    var html = '<div class="stack">';

    // =========================================================================
    // BLOCO 1 (TOPO) — Destino da Clínica + Editor de Perguntas da Especialidade
    // =========================================================================
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">1. Destino das Respostas da Clínica &amp; Editor de Perguntas</h2>' +
            '<p class="card-subtitle">Configure o WhatsApp e o E-mail da clínica e personalize as perguntas de <strong>' + escapeHtml(sp.nome) + '</strong>. Tudo fica salvo apenas neste navegador.</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="form-group">' +
            '<label class="form-label" for="clinic-whatsapp">WhatsApp da Clínica (DDI + DDD + Número)</label>' +
            '<input type="tel" id="clinic-whatsapp" class="form-control" value="' + escapeHtml(clinicConfig.whatsapp) + '" placeholder="Ex: 5511999999999">' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="clinic-email">E-mail da Clínica</label>' +
            '<input type="email" id="clinic-email" class="form-control" value="' + escapeHtml(clinicConfig.email) + '" placeholder="Ex: recepcao@clinica.com.br">' +
          '</div>' +
        '</div>' +
        '<div class="card-header" style="margin-top:6px;margin-bottom:0;padding-top:12px;border-top:1px solid var(--border-color);">' +
          '<div>' +
            '<h3 class="card-title">Perguntas Específicas — ' + escapeHtml(sp.nome) + '</h3>' +
            '<p class="card-subtitle">Adicione, edite, reordene ou remova perguntas. Gatilhos de risco ficam apenas no seu painel e nunca são expostos no formulário do paciente.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="toggle-add-q">' +
              (showAddForm ? 'Fechar Formulário' : '+ Adicionar Pergunta') +
            '</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="restore-default-q">Restaurar Padrão</button>' +
          '</div>' +
        '</div>';

    if (showAddForm) {
      html += renderQuestionForm("addq", null, "Salvar Nova Pergunta");
    }

    html += '<div class="stack">';
    if (perguntas.length === 0) {
      html += '<div class="prev-value-box">Nenhuma pergunta específica configurada. Clique em <strong>+ Adicionar Pergunta</strong> acima.</div>';
    } else {
      for (var i = 0; i < perguntas.length; i++) {
        var p = perguntas[i];
        var hasRisk = p.regraRisco && Array.isArray(p.regraRisco.gatilhos) && p.regraRisco.gatilhos.length > 0;
        html += '<div class="metric-card stack">';
        if (editingIdx === i) {
          html += renderQuestionForm("editq", p, "Salvar Alterações");
        } else {
          html +=
            '<div class="question-item-row">' +
              '<div class="question-item-body">' +
                '<div class="badges-row" style="margin-bottom:4px;">' +
                  '<span class="badge badge-neutral">#' + (i + 1) + ' • ' + escapeHtml(p.tipo) + '</span>' +
                  (hasRisk
                    ? '<span class="badge ' + (p.regraRisco.nivel === "alto" ? 'badge-risk-high' : 'badge-risk-mod') + '">Gatilho: ' + escapeHtml(p.regraRisco.gatilhos.join(", ")) + '</span>'
                    : '') +
                '</div>' +
                '<strong>' + escapeHtml(p.label) + '</strong>' +
                (p.opcoes && p.opcoes.length > 0
                  ? '<div style="font-size:0.84rem;color:var(--text-secondary);margin-top:3px;">Opções: ' + escapeHtml(p.opcoes.join(" | ")) + '</div>'
                  : '') +
              '</div>' +
              '<div class="question-item-actions">' +
                '<button type="button" class="btn btn-secondary btn-sm btn-icon" data-action="move-up" data-idx="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Mover para cima">↑</button>' +
                '<button type="button" class="btn btn-secondary btn-sm btn-icon" data-action="move-down" data-idx="' + i + '"' + (i === perguntas.length - 1 ? ' disabled' : '') + ' aria-label="Mover para baixo">↓</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" data-action="edit-q" data-idx="' + i + '">Editar</button>' +
                '<button type="button" class="btn btn-outline-danger btn-sm" data-action="remove-q" data-idx="' + i + '">Remover</button>' +
              '</div>' +
            '</div>';
        }
        html += '</div>';
      }
    }
    html += '</div></div>';

    // =========================================================================
    // BLOCO 2 (BASE) — Gerar Link Descartável de Triagem (?t=<token>)
    // =========================================================================
    var pacIdade = selectedPatient && global.ClinicalEngine && global.ClinicalEngine.calculateAgeText
      ? global.ClinicalEngine.calculateAgeText(selectedPatient.dataNascimento, sp.paciente.idade)
      : (sp.paciente.idade || "");

    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">2. Gerar Link de Triagem</h2>' +
            '<p class="card-subtitle">' +
              (modo === "retorno"
                ? 'Selecione um paciente fictício ou uma triagem anterior salva no Google Sheets para gerar um link descartável (<code>paciente.html?t=...</code>).'
                : 'No modo 1ª Consulta, gera um link descartável (<code>paciente.html?t=...</code>) com formulário em branco.') +
            '</p>' +
          '</div>' +
        '</div>' +
        '<div class="segmented-control" role="group" aria-label="Tipo de envio da triagem">' +
          '<button type="button" class="btn ' + (modo === "primeira" ? 'btn-primary' : 'btn-secondary') + '" data-action="set-modo" data-modo="primeira">' +
            '1ª Consulta (Em branco)' +
          '</button>' +
          '<button type="button" class="btn ' + (modo === "retorno" ? 'btn-primary' : 'btn-secondary') + '" data-action="set-modo" data-modo="retorno">' +
            'Retorno / Remarcação' +
          '</button>' +
        '</div>';

    if (modo === "retorno") {
      html +=
        '<div class="grid-2">' +
          '<div class="form-group">' +
            '<div id="patient-return-combobox"></div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="retorno-sheets-triage-select">Ou selecionar triagem anterior do Google Sheets</label>' +
            '<select id="retorno-sheets-triage-select" class="form-select">' +
              '<option value="">Usar paciente selecionado ao lado</option>';

      for (var t = 0; t < sheetsTriagesCache.length; t++) {
        var tr = sheetsTriagesCache[t];
        var labelTr = (tr.pacienteNome || "Paciente") + " — " + (tr.criadoEm ? tr.criadoEm.slice(0, 10) : "");
        html += '<option value="' + escapeHtml(tr.triagemId) + '"' + (tr.triagemId === selectedSheetTriageId ? ' selected' : '') + '>' + escapeHtml(labelTr) + '</option>';
      }

      html +=
            '</select>' +
          '</div>' +
        '</div>';

      var selectedSheet = findSelectedSheetTriage();
      if (selectedSheet) {
        html +=
          '<div class="change-item">' +
            '<span class="badge badge-change" style="margin-bottom:4px;">TRIAGEM ANTERIOR DO SHEETS</span><br>' +
            '<strong>' + escapeHtml(selectedSheet.pacienteNome || "Paciente") + '</strong>' +
            (selectedSheet.pacienteDataNasc ? ' (DN: ' + escapeHtml(selectedSheet.pacienteDataNasc) + ')' : '') +
          '</div>';
      } else if (selectedPatient) {
        html +=
          '<div class="prev-value-box">' +
            '<strong>Paciente selecionado:</strong> ' + escapeHtml(selectedPatient.nome) + ' (' + escapeHtml(pacIdade) + ') • ' +
            'Última consulta: <strong>' + escapeHtml(selectedPatient.ultimaConsulta || "-") + '</strong><br>' +
            '<small>' + escapeHtml(selectedPatient.escolaOuOcupacao || "") + (selectedPatient.atividades ? ' • ' + escapeHtml(selectedPatient.atividades) : '') + '</small>' +
          '</div>';
      }
    }

    if (!sheetsConfigured) {
      html +=
        '<div class="callout-info" role="note">' +
          '<strong>Google Apps Script não configurado:</strong> informe <code>APPS_SCRIPT_URL</code> em <code>js/config.js</code> para gerar tokens descartáveis no Google Sheets.' +
        '</div>';
    }

    if (generateError) {
      html +=
        '<div class="risk-item" role="alert">' +
          '<strong>Erro ao gerar link:</strong> ' + escapeHtml(generateError) +
        '</div>';
    }

    html +=
      '<div class="block-actions">' +
        '<button type="button" class="btn btn-primary" data-action="generate-token-link"' + (isGenerating ? ' disabled' : '') + '>' +
          (isGenerating ? 'Gerando link descartável...' : 'Gerar Link Descartável') +
        '</button>' +
      '</div>';

    if (generatedLink) {
      html +=
        '<div class="prev-value-box stack">' +
          '<div><strong>Link descartável gerado (token <code>' + escapeHtml(generatedToken) + '</code>):</strong></div>' +
          '<div style="word-break:break-all;"><code>' + escapeHtml(generatedLink) + '</code></div>' +
          '<div class="block-actions" style="margin-top:4px;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="copy-direct-link">Copiar Link da Triagem</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="copy-reception-wa">Copiar Mensagem WhatsApp</button>' +
            '<a id="anchor-patient-link" class="btn btn-change btn-sm" href="' + escapeHtml(generatedLink) + '" target="_blank" rel="noopener">Clique aqui para preencher o formulário</a>' +
          '</div>' +
        '</div>';
    }

    html += '</div></div>';
    container.innerHTML = html;

    if (modo === "retorno") {
      loadSheetsTriagesOnce(sp.id, container, ctx);
    }

    // Monta combobox pesquisável de pacientes no modo Retorno
    if (modo === "retorno" && global.SearchCombobox && Array.isArray(sp.pacientes)) {
      var pacComboContainer = container.querySelector("#patient-return-combobox");
      if (pacComboContainer) {
        global.SearchCombobox.mount(pacComboContainer, {
          items: sp.pacientes,
          selectedId: selectedPatient ? selectedPatient.id : "",
          label: "Localizar paciente para retorno (" + sp.pacientes.length + " cadastrados em " + sp.nome + ")",
          placeholder: "Buscar paciente por nome, escola ou ocupação...",
          inputId: "patient-search-input",
          listboxId: "patient-listbox",
          emptyText: "Nenhum paciente encontrado nesta especialidade.",
          getName: function (pItem) { return pItem.nome; },
          getSub: function (pItem) {
            return "DN: " + pItem.dataNascimento + " • Última consulta: " + pItem.ultimaConsulta + " • " + pItem.escolaOuOcupacao;
          },
          getSearchText: function (pItem) {
            return pItem.nome + " " + pItem.escolaOuOcupacao + " " + pItem.atividades + " " + pItem.dataNascimento;
          },
          onSelect: function (patientId) {
            selectedSheetTriageId = "";
            global.AppState.selectPatient(patientId);
            ctx.showToast("Paciente selecionado para o link de retorno!");
          }
        });
      }
    }

    var sheetSelectEl = container.querySelector("#retorno-sheets-triage-select");
    if (sheetSelectEl) {
      sheetSelectEl.addEventListener("change", function () {
        selectedSheetTriageId = this.value || "";
        render(container, ctx);
      });
    }

    // Bind events — Contatos da Clínica
    var waInput = container.querySelector("#clinic-whatsapp");
    if (waInput) {
      waInput.addEventListener("input", function () {
        global.AppState.updateClinicConfig({ whatsapp: this.value }, { silent: true });
      });
    }

    var emailInput = container.querySelector("#clinic-email");
    if (emailInput) {
      emailInput.addEventListener("input", function () {
        global.AppState.updateClinicConfig({ email: this.value }, { silent: true });
      });
    }

    // Bind events — Modo 1ª Consulta vs Retorno
    var modoBtns = container.querySelectorAll('[data-action="set-modo"]');
    for (var mb = 0; mb < modoBtns.length; mb++) {
      modoBtns[mb].addEventListener("click", function () {
        var newModo = this.getAttribute("data-modo");
        generatedLink = "";
        generatedToken = "";
        generateError = "";
        global.AppState.setModoTriagem(newModo);
      });
    }

    // Bind event — Gerar Link Descartável no Google Sheets
    var genBtn = container.querySelector('[data-action="generate-token-link"]');
    if (genBtn) {
      genBtn.addEventListener("click", function () {
        if (isGenerating) return;
        generateError = "";
        if (!global.SheetsClient || !global.SheetsClient.isConfigured()) {
          generateError = "Endpoint do Google Apps Script não configurado em js/config.js.";
          render(container, ctx);
          return;
        }
        var latestCfg = global.AppState.getClinicConfig();
        var latestModo = spState.modoTriagem === "primeira" ? "primeira" : "retorno";
        var latestPatient = global.AppState.getSelectedPatient(sp, spState);
        var payload = buildPayloadForToken(sp, spState, latestModo, latestCfg, latestPatient);
        var modoApi = latestModo === "retorno" ? "retorno" : "primeira_consulta";

        isGenerating = true;
        render(container, ctx);

        global.SheetsClient.createToken(sp.id, modoApi, payload)
          .then(function (res) {
            isGenerating = false;
            generatedToken = res.token;
            generatedLink = global.LinkCodec.buildPatientTokenLink(getPatientPageUrl(), res.token);
            generatedWaMsg = buildReceptionMessage(sp, generatedLink, latestModo, latestPatient);
            render(container, ctx);
            ctx.showToast("Link descartável gerado e salvo no Google Sheets!");
          })
          .catch(function (err) {
            isGenerating = false;
            generateError = (err && err.message) || "Falha ao criar token no Google Sheets.";
            render(container, ctx);
          });
      });
    }

    var btnCopyLink = container.querySelector('[data-action="copy-direct-link"]');
    if (btnCopyLink) {
      btnCopyLink.addEventListener("click", function () {
        ctx.copyText(generatedLink, "Link descartável da triagem copiado!");
      });
    }

    var btnCopyWa = container.querySelector('[data-action="copy-reception-wa"]');
    if (btnCopyWa) {
      btnCopyWa.addEventListener("click", function () {
        ctx.copyText(generatedWaMsg, "Mensagem da recepção copiada para o WhatsApp!");
      });
    }

    // Bind events — Editor de Perguntas
    var toggleAddBtn = container.querySelector('[data-action="toggle-add-q"]');
    if (toggleAddBtn) {
      toggleAddBtn.addEventListener("click", function () {
        showAddForm = !showAddForm;
        editingIdx = -1;
        render(container, ctx);
      });
    }

    var addSaveBtn = container.querySelector('[data-action="addq-save"]');
    if (addSaveBtn) {
      addSaveBtn.addEventListener("click", function () {
        var newQ = readQuestionForm(container, "addq", null, "");
        if (!newQ) {
          ctx.showToast("Informe o texto da pergunta antes de salvar.");
          return;
        }
        showAddForm = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.perguntasConfig.push(newQ);
        });
        ctx.showToast("Nova pergunta adicionada à triagem!");
      });
    }

    var addCancelBtn = container.querySelector('[data-action="addq-cancel"]');
    if (addCancelBtn) {
      addCancelBtn.addEventListener("click", function () {
        showAddForm = false;
        render(container, ctx);
      });
    }

    var restoreBtn = container.querySelector('[data-action="restore-default-q"]');
    if (restoreBtn) {
      restoreBtn.addEventListener("click", function () {
        editingIdx = -1;
        showAddForm = false;
        global.AppState.updateCurrentSpecialtyState(function (s, spec) {
          s.perguntasConfig = JSON.parse(JSON.stringify(spec.perguntasEspecificas));
        });
        ctx.showToast("Perguntas padrão de " + sp.nome + " restauradas!");
      });
    }

    var editBtns = container.querySelectorAll('[data-action="edit-q"]');
    for (var eb = 0; eb < editBtns.length; eb++) {
      editBtns[eb].addEventListener("click", function () {
        editingIdx = Number(this.getAttribute("data-idx"));
        showAddForm = false;
        render(container, ctx);
      });
    }

    var editSaveBtn = container.querySelector('[data-action="editq-save"]');
    if (editSaveBtn) {
      editSaveBtn.addEventListener("click", function () {
        var existing = perguntas[editingIdx];
        var updated = readQuestionForm(container, "editq", existing.id, existing.respostaAnterior);
        if (!updated) {
          ctx.showToast("Informe o texto da pergunta.");
          return;
        }
        var targetIdx = editingIdx;
        editingIdx = -1;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.perguntasConfig[targetIdx] = updated;
        });
        ctx.showToast("Pergunta atualizada!");
      });
    }

    var editCancelBtn = container.querySelector('[data-action="editq-cancel"]');
    if (editCancelBtn) {
      editCancelBtn.addEventListener("click", function () {
        editingIdx = -1;
        render(container, ctx);
      });
    }

    var removeBtns = container.querySelectorAll('[data-action="remove-q"]');
    for (var rb = 0; rb < removeBtns.length; rb++) {
      removeBtns[rb].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-idx"));
        editingIdx = -1;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.perguntasConfig.splice(idx, 1);
        });
        ctx.showToast("Pergunta removida.");
      });
    }

    var upBtns = container.querySelectorAll('[data-action="move-up"]');
    for (var ub = 0; ub < upBtns.length; ub++) {
      upBtns[ub].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-idx"));
        if (idx <= 0) return;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          var tmp = s.perguntasConfig[idx - 1];
          s.perguntasConfig[idx - 1] = s.perguntasConfig[idx];
          s.perguntasConfig[idx] = tmp;
        });
      });
    }

    var downBtns = container.querySelectorAll('[data-action="move-down"]');
    for (var db = 0; db < downBtns.length; db++) {
      downBtns[db].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-idx"));
        if (idx >= perguntas.length - 1) return;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          var tmp = s.perguntasConfig[idx + 1];
          s.perguntasConfig[idx + 1] = s.perguntasConfig[idx];
          s.perguntasConfig[idx] = tmp;
        });
      });
    }
  }

  global.ConfigTriagemTab = {
    render: render
  };
})(window);
