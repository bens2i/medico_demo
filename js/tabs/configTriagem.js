/* configTriagem.js — Aba 1 (Médico): Editor de Perguntas + Geração de CSV Novo/Retorno + WhatsApp da Recepção */
(function (global) {
  "use strict";

  var PREVIEW_STORAGE_KEY = "jornada_paciente_preview_csv";
  var editingIdx = -1;
  var showAddForm = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getPatientPageUrl() {
    try {
      var href = global.location.href;
      var base = href.substring(0, href.lastIndexOf("/") + 1);
      return base + "paciente.html";
    } catch (e) {
      return "./paciente.html";
    }
  }

  function buildReceptionMessage(sp) {
    var link = getPatientPageUrl();
    return (
      "Olá, " + sp.paciente.nome + "! Tudo bem? 😊\n" +
      "Aqui é da recepção da *" + sp.clinicaFicticia + "*.\n" +
      "Para agilizar sua consulta de *" + sp.nome + "* com *" + sp.medicoFicticio + "*, estamos enviando em anexo o arquivo da sua pré-consulta (formato .csv).\n\n" +
      "1️⃣ Salve o arquivo .csv anexo no seu celular ou computador.\n" +
      "2️⃣ Abra o link abaixo e carregue o arquivo:\n" +
      "🔗 " + link + "\n" +
      "3️⃣ Ao finalizar, clique em *Enviar / Baixar CSV Preenchido* e devolva o arquivo por aqui mesmo!"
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

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var perguntas = Array.isArray(spState.perguntasConfig) ? spState.perguntasConfig : sp.perguntasEspecificas;
    var waMsg = buildReceptionMessage(sp);

    var html = '<div class="stack">';

    // 1. Card de Geração de CSV + Envio para o Paciente
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Gerar CSV de Triagem e Enviar ao Paciente</h2>' +
            '<p class="card-subtitle">' +
              'Paciente: <strong>' + escapeHtml(sp.paciente.nome) + '</strong> (' + escapeHtml(sp.paciente.idade) + ') • ' +
              'O arquivo .csv leva as perguntas configuradas abaixo (sem exibir regras de risco ao paciente).' +
            '</p>' +
          '</div>' +
        '</div>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="export-csv-novo">Gerar Novo CSV (1ª Consulta)</button>' +
          '<button type="button" class="btn btn-change" data-action="export-csv-retorno">Gerar CSV de Retorno (Atualização)</button>' +
          '<button type="button" class="btn btn-secondary" data-action="preview-patient-retorno">Simular Visão do Paciente (Retorno) ↗</button>' +
          '<button type="button" class="btn btn-secondary" data-action="preview-patient-novo">Simular Visão do Paciente (1ª Consulta) ↗</button>' +
        '</div>' +
        '<div class="form-group" style="margin-top:8px;">' +
          '<label class="form-label" for="reception-wa-text">Mensagem pronta para a recepção (WhatsApp)</label>' +
          '<textarea id="reception-wa-text" class="form-textarea preview-box" rows="6" readonly>' + escapeHtml(waMsg) + '</textarea>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="copy-reception-wa">Copiar Mensagem WhatsApp</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    // 2. Editor de Perguntas da Especialidade
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Editor de Perguntas — ' + escapeHtml(sp.nome) + '</h2>' +
            '<p class="card-subtitle">Adicione, edite, reordene ou remova perguntas específicas. Alterações ficam salvas automaticamente neste navegador.</p>' +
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
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
              '<div>' +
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
              '<div class="block-actions" style="margin-top:0;">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-action="move-up" data-idx="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Mover para cima">↑</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" data-action="move-down" data-idx="' + i + '"' + (i === perguntas.length - 1 ? ' disabled' : '') + ' aria-label="Mover para baixo">↓</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" data-action="edit-q" data-idx="' + i + '">Editar</button>' +
                '<button type="button" class="btn btn-outline-danger btn-sm" data-action="remove-q" data-idx="' + i + '">Remover</button>' +
              '</div>' +
            '</div>';
        }
        html += '</div>';
      }
    }
    html += '</div></div>';

    html += '</div>';
    container.innerHTML = html;

    // Bind events — Exportar CSVs
    function handleExport(modoCsv) {
      var payload = global.CsvCodec.buildTriagemPayloadFromState(sp, spState, modoCsv);
      var csv = global.CsvCodec.serializeTriagem(payload);
      var suffix = modoCsv === "retorno" ? "retorno" : "primeira_consulta";
      var filename = "triagem_" + sp.id + "_" + suffix + ".csv";
      global.CsvCodec.downloadCsv(filename, csv);
      ctx.showToast("CSV gerado (" + filename + ")! Envie este arquivo ao paciente.");
    }

    function handlePreview(modoCsv) {
      var payload = global.CsvCodec.buildTriagemPayloadFromState(sp, spState, modoCsv);
      var csv = global.CsvCodec.serializeTriagem(payload);
      try {
        global.localStorage.setItem(PREVIEW_STORAGE_KEY, csv);
      } catch (e) {
        // fallback via query params
      }
      global.open("./paciente.html?preview=1&esp=" + encodeURIComponent(sp.id) + "&modo=" + encodeURIComponent(modoCsv), "_blank");
    }

    var btnNovo = container.querySelector('[data-action="export-csv-novo"]');
    if (btnNovo) btnNovo.addEventListener("click", function () { handleExport("primeira_consulta"); });

    var btnRet = container.querySelector('[data-action="export-csv-retorno"]');
    if (btnRet) btnRet.addEventListener("click", function () { handleExport("retorno"); });

    var btnPrevRet = container.querySelector('[data-action="preview-patient-retorno"]');
    if (btnPrevRet) btnPrevRet.addEventListener("click", function () { handlePreview("retorno"); });

    var btnPrevNovo = container.querySelector('[data-action="preview-patient-novo"]');
    if (btnPrevNovo) btnPrevNovo.addEventListener("click", function () { handlePreview("primeira_consulta"); });

    var btnCopyWa = container.querySelector('[data-action="copy-reception-wa"]');
    if (btnCopyWa) {
      btnCopyWa.addEventListener("click", function () {
        ctx.copyText(waMsg, "Mensagem da recepção copiada para o WhatsApp!");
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
