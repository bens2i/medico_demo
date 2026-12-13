/* historico.js — Aba 4: Linha do tempo, Tabela Evolutiva de Exames, Importação Simulada, Edição Médica e Remarcação */
(function (global) {
  "use strict";

  var showImportPanel = false;
  var showRemarcacaoCard = false;
  var editingExams = false;
  var editingMetricIdx = -1;
  var showAddTimelineForm = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTodayBR() {
    var d = new Date();
    var dd = String(d.getDate()).padStart(2, "0");
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var yyyy = d.getFullYear();
    return dd + "/" + mm + "/" + yyyy;
  }

  function buildReceptionWhatsApp(sp) {
    return (
      "Olá, " + sp.paciente.nome + "! Tudo bem? 😊\n" +
      "Aqui é da recepção da *" + sp.clinicaFicticia + "*.\n" +
      "Seu retorno de *" + sp.nome + "* com *" + sp.medicoFicticio + "* está pré-agendado!\n\n" +
      "Para agilizar seu atendimento, clique no link abaixo e confirme se seus dados e medicações continuam iguais (leva menos de 1 minuto):\n" +
      "🔗 https://demo.clinica/triagem-retorno?esp=" + sp.id
    );
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var exames = spState.exames;
    var historico = spState.historico || [];
    var metricas = spState.metricas || sp.metricasHistorico || [];

    var html = '<div class="stack">';

    // 1. Tabela Evolutiva de Exames + Botões Editar / Importar Laudo Simulado
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Tabela Evolutiva de Resultados de Exames</h2>' +
            '<p class="card-subtitle">Comparativo automático frente às faixas de referência e variação em relação ao exame anterior.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-edit-exams">' +
              (editingExams ? 'Cancelar Edição' : 'Editar Valores') +
            '</button>' +
            '<button type="button" class="btn btn-primary" data-action="toggle-import">' +
              (exames.laudoImportado ? 'Novo Exame Já Importado' : 'Simular Importação de Novo Exame') +
            '</button>' +
          '</div>' +
        '</div>';

    // Painel de Conferência Rápida (quando aberto)
    if (showImportPanel && !exames.laudoImportado) {
      var laudo = exames.laudoSimulado;
      html +=
        '<div class="card card-change stack" id="import-review-panel">' +
          '<div>' +
            '<h3 class="card-title">Conferência Rápida do Laudo Simulado</h3>' +
            '<p class="card-subtitle">Laboratório: <strong>' + escapeHtml(laudo.laboratorio) + '</strong> • Data: <strong>' + escapeHtml(laudo.data) + '</strong> (você pode ajustar os valores antes de confirmar)</p>' +
          '</div>' +
          '<div class="grid-2">';

      for (var r = 0; r < laudo.resultados.length; r++) {
        var res = laudo.resultados[r];
        var bioName = res.biomarcadorId;
        var bioUnit = "";
        for (var b = 0; b < exames.biomarcadores.length; b++) {
          if (exames.biomarcadores[b].id === res.biomarcadorId) {
            bioName = exames.biomarcadores[b].nome;
            bioUnit = exames.biomarcadores[b].unidade;
            break;
          }
        }
        html +=
          '<div class="form-group">' +
            '<label class="form-label" for="imp-' + escapeHtml(res.biomarcadorId) + '">' + escapeHtml(bioName) + ' (' + escapeHtml(bioUnit) + ')</label>' +
            '<input type="number" step="any" class="form-control" id="imp-' + escapeHtml(res.biomarcadorId) + '" data-import-bio="' + escapeHtml(res.biomarcadorId) + '" value="' + escapeHtml(res.valor) + '">' +
          '</div>';
      }

      html +=
          '</div>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="confirm-import">Confirmar e Adicionar à Tabela</button>' +
            '<button type="button" class="btn btn-secondary" data-action="cancel-import">Cancelar</button>' +
          '</div>' +
        '</div>';
    }

    // Tabela Responsiva
    html += '<div class="table-responsive"><table class="exam-table"><thead><tr>' +
      '<th>Biomarcador (Ref.)</th>';
    for (var d = 0; d < exames.datas.length; d++) {
      html += '<th>' + escapeHtml(exames.datas[d]) + '</th>';
    }
    html += '</tr></thead><tbody>';

    for (var i = 0; i < exames.biomarcadores.length; i++) {
      var bio = exames.biomarcadores[i];
      html +=
        '<tr>' +
          '<td><strong>' + escapeHtml(bio.nome) + '</strong><br>' +
            '<small style="color:var(--text-muted);">' + bio.refMin + ' – ' + bio.refMax + ' ' + escapeHtml(bio.unidade) + '</small>' +
          '</td>';

      for (var c = 0; c < exames.datas.length; c++) {
        var val = bio.valores[c];
        if (editingExams) {
          html +=
            '<td>' +
              '<input type="number" step="any" class="form-control" style="min-width:88px;padding:6px 8px;" ' +
                'data-edit-exam-bio="' + i + '" data-edit-exam-col="' + c + '" value="' + escapeHtml(val) + '">' +
            '</td>';
        } else {
          var prevVal = c > 0 ? bio.valores[c - 1] : undefined;
          var ev = global.ClinicalEngine.evaluateExamValue(val, bio.refMin, bio.refMax, prevVal);
          var badgeClass = ev.status === "alto" ? "badge-risk-high" : (ev.status === "baixo" ? "badge-risk-mod" : "badge-ok");
          html +=
            '<td>' +
              '<span class="exam-cell-val">' + escapeHtml(val) + '</span>' +
              '<span class="badge ' + badgeClass + '">' + ev.statusLabel + '</span>' +
              (ev.trend ? '<span class="exam-trend" title="Variação em relação ao exame anterior">' + ev.trend + '</span>' : '') +
            '</td>';
        }
      }
      html += '</tr>';
    }

    html += '</tbody></table></div>';

    if (editingExams) {
      html +=
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="save-edit-exams">Salvar Valores da Tabela</button>' +
        '</div>';
    }

    // Nota Técnica Obrigatória sobre Agente de IA
    html +=
      '<div class="callout-info" role="note">' +
        '<strong>Nota sobre leitura automática de exames (Implementação Real vs. Demo):</strong>' +
        'Nesta demonstração estática, a importação de exames é simulada localmente. Em um consultório real, a forma mais confiável de ler diferentes tipos de exames é adicionar um agente de IA (com conferência rápida da equipe antes de salvar). A extração puramente programática (sem IA) enfrenta limitações práticas importantes: cada laboratório utiliza um layout diferente de PDF, pacientes frequentemente enviam fotos tiradas pelo celular ou arquivos escaneados sem texto selecionável, e exames de imagem/laudos descritivos não seguem um padrão fixo de tabela. O agente de IA resolve essa variedade estruturando os resultados automaticamente no histórico do paciente.' +
      '</div>';

    html += '</div>';

    // 2. Indicadores de Evolução Clínica (Editáveis pelo Médico — ex: Peso, Altura, PA)
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Indicadores de Evolução Clínica</h2>' +
            '<p class="card-subtitle">Acompanhamento longitudinal preenchido e atualizado pelo médico em consulta (ex: peso, estatura, PA, escores).</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">';

    for (var m = 0; m < metricas.length; m++) {
      var met = metricas[m];
      var isEditingThis = editingMetricIdx === m;
      html +=
        '<div class="metric-card stack">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<strong>' + escapeHtml(met.nome) + ' (' + escapeHtml(met.unidade) + ')</strong>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-edit-metric" data-metric-idx="' + m + '">' +
              (isEditingThis ? 'Fechar' : '+ Atualizar / Editar') +
            '</button>' +
          '</div>' +
          '<div class="metric-series">';

      for (var s = 0; s < met.serie.length; s++) {
        var pt = met.serie[s];
        html +=
          '<div class="metric-point">' +
            '<div style="font-size:0.75rem;color:var(--text-muted);">' + escapeHtml(pt.data) + '</div>' +
            '<div style="font-size:1.05rem;font-weight:700;">' + escapeHtml(pt.valor) + '</div>' +
          '</div>';
      }
      html += '</div>';

      if (isEditingThis) {
        html +=
          '<div class="stack" style="padding-top:8px;border-top:1px solid var(--border-color);">' +
            '<div style="font-size:0.84rem;font-weight:600;">Adicionar nova medição (' + escapeHtml(met.unidade) + '):</div>' +
            '<div class="grid-2">' +
              '<input type="text" class="form-control" id="new-metric-date-' + m + '" value="' + getTodayBR() + '" placeholder="DD/MM/AAAA" aria-label="Data da medição">' +
              '<input type="text" class="form-control" id="new-metric-val-' + m + '" placeholder="Novo valor (ex: 72.5)" aria-label="Valor da medição">' +
            '</div>' +
            '<div class="block-actions" style="margin-top:0;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="add-metric-point" data-metric-idx="' + m + '">Salvar Nova Medição</button>' +
            '</div>' +
          '</div>';
      }
      html += '</div>';
    }
    html += '</div></div>';

    // 3. Linha do Tempo + Novo Registro + Fluxo de Remarcação
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Linha do Tempo do Paciente</h2>' +
            '<p class="card-subtitle">Consultas, retornos, exames importados e kits enviados.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-add-timeline">' +
              (showAddTimelineForm ? 'Cancelar Registro' : '+ Novo Registro') +
            '</button>' +
            '<button type="button" class="btn btn-change" data-action="toggle-remarcacao">Agendar Retorno e Enviar Nova Triagem</button>' +
          '</div>' +
        '</div>';

    if (showAddTimelineForm) {
      html +=
        '<div class="card card-change stack" id="add-timeline-panel">' +
          '<h3 class="card-title">Adicionar Registro na Linha do Tempo</h3>' +
          '<div class="grid-2">' +
            '<div class="form-group">' +
              '<label class="form-label" for="tl-date">Data (DD/MM/AAAA)</label>' +
              '<input type="text" id="tl-date" class="form-control" value="' + getTodayBR() + '">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="tl-type">Tipo</label>' +
              '<select id="tl-type" class="form-select">' +
                '<option value="Consulta">Consulta</option>' +
                '<option value="Retorno" selected>Retorno</option>' +
                '<option value="Kit Enviado">Kit Enviado</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="tl-resumo">Resumo clínico do atendimento</label>' +
            '<textarea id="tl-resumo" class="form-textarea" placeholder="Ex: Peso aferido em consulta, ajuste de dose e solicitação de exames..."></textarea>' +
          '</div>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="save-timeline-entry">Adicionar à Linha do Tempo</button>' +
          '</div>' +
        '</div>';
    }

    if (showRemarcacaoCard) {
      var msgRec = buildReceptionWhatsApp(sp);
      html +=
        '<div class="card card-change stack" id="remarcacao-card">' +
          '<h3 class="card-title">Mensagem de Remarcação para a Recepção (WhatsApp)</h3>' +
          '<pre class="preview-box">' + escapeHtml(msgRec) + '</pre>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="copy-remarcacao">Copiar Mensagem WhatsApp</button>' +
            '<button type="button" class="btn btn-change" data-action="simular-link-paciente">Simular Paciente Abrindo o Link →</button>' +
          '</div>' +
        '</div>';
    }

    html += '<div class="timeline">';
    for (var h = historico.length - 1; h >= 0; h--) {
      var evItem = historico[h];
      html +=
        '<div class="timeline-item">' +
          '<div class="badges-row">' +
            '<span class="badge badge-neutral">' + escapeHtml(evItem.data) + '</span>' +
            '<span class="badge badge-change">' + escapeHtml(evItem.tipo) + '</span>' +
          '</div>' +
          '<div><strong>' + escapeHtml(evItem.resumo) + '</strong></div>' +
          '<div class="badges-row" style="margin-top:6px;">';
      for (var dk = 0; dk < (evItem.destaques || []).length; dk++) {
        html += '<span class="badge badge-neutral">' + escapeHtml(evItem.destaques[dk]) + '</span>';
      }
      html += '</div></div>';
    }
    html += '</div></div>';

    html += '</div>';
    container.innerHTML = html;

    // Bind events — Editar Exames
    var editExamsBtn = container.querySelector('[data-action="toggle-edit-exams"]');
    if (editExamsBtn) {
      editExamsBtn.addEventListener("click", function () {
        editingExams = !editingExams;
        render(container, ctx);
      });
    }

    var saveExamsBtn = container.querySelector('[data-action="save-edit-exams"]');
    if (saveExamsBtn) {
      saveExamsBtn.addEventListener("click", function () {
        var examInputs = container.querySelectorAll("[data-edit-exam-bio]");
        var updates = [];
        for (var idx = 0; idx < examInputs.length; idx++) {
          updates.push({
            bioIdx: Number(examInputs[idx].getAttribute("data-edit-exam-bio")),
            colIdx: Number(examInputs[idx].getAttribute("data-edit-exam-col")),
            val: Number(examInputs[idx].value)
          });
        }
        editingExams = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          for (var u = 0; u < updates.length; u++) {
            var up = updates[u];
            if (!isNaN(up.val) && s.exames.biomarcadores[up.bioIdx]) {
              s.exames.biomarcadores[up.bioIdx].valores[up.colIdx] = up.val;
            }
          }
        });
        ctx.showToast("Valores de exames atualizados!");
      });
    }

    // Bind events — Importação Simulada
    var importBtn = container.querySelector('[data-action="toggle-import"]');
    if (importBtn) {
      importBtn.addEventListener("click", function () {
        if (exames.laudoImportado) {
          ctx.showToast("O laudo simulado já foi importado. Use 'Resetar Demo' para testar novamente.");
          return;
        }
        showImportPanel = !showImportPanel;
        render(container, ctx);
      });
    }

    var cancelImportBtn = container.querySelector('[data-action="cancel-import"]');
    if (cancelImportBtn) {
      cancelImportBtn.addEventListener("click", function () {
        showImportPanel = false;
        render(container, ctx);
      });
    }

    var confirmImportBtn = container.querySelector('[data-action="confirm-import"]');
    if (confirmImportBtn) {
      confirmImportBtn.addEventListener("click", function () {
        var inputs = container.querySelectorAll("[data-import-bio]");
        var valuesMap = {};
        for (var idx = 0; idx < inputs.length; idx++) {
          valuesMap[inputs[idx].getAttribute("data-import-bio")] = Number(inputs[idx].value);
        }
        showImportPanel = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          var laudoSim = s.exames.laudoSimulado;
          s.exames.datas.push(laudoSim.data);
          for (var j = 0; j < s.exames.biomarcadores.length; j++) {
            var bItem = s.exames.biomarcadores[j];
            var newVal = valuesMap[bItem.id];
            bItem.valores.push(!isNaN(newVal) ? newVal : bItem.valores[bItem.valores.length - 1]);
          }
          s.exames.laudoImportado = true;
          s.historico.push({
            data: laudoSim.data,
            tipo: "Retorno",
            resumo: "Novo exame importado (" + laudoSim.laboratorio + ") após conferência rápida.",
            destaques: ["Tabela evolutiva atualizada", "Conferência humana concluída"]
          });
        });
        ctx.showToast("Novo exame adicionado à tabela evolutiva e registrado no histórico!");
      });
    }

    // Bind events — Métricas (Peso, Altura, PA, etc.)
    var metricBtns = container.querySelectorAll('[data-action="toggle-edit-metric"]');
    for (var mb = 0; mb < metricBtns.length; mb++) {
      metricBtns[mb].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-metric-idx"));
        editingMetricIdx = editingMetricIdx === idx ? -1 : idx;
        render(container, ctx);
      });
    }

    var addMetricBtns = container.querySelectorAll('[data-action="add-metric-point"]');
    for (var am = 0; am < addMetricBtns.length; am++) {
      addMetricBtns[am].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-metric-idx"));
        var dateEl = container.querySelector("#new-metric-date-" + idx);
        var valEl = container.querySelector("#new-metric-val-" + idx);
        var newDate = dateEl ? dateEl.value.trim() : getTodayBR();
        var newVal = valEl ? valEl.value.trim() : "";
        if (!newVal) {
          ctx.showToast("Informe o valor da medição antes de salvar.");
          return;
        }
        editingMetricIdx = -1;
        global.AppState.updateCurrentSpecialtyState(function (s, spec) {
          if (!s.metricas) {
            s.metricas = JSON.parse(JSON.stringify(spec.metricasHistorico || []));
          }
          if (s.metricas[idx]) {
            s.metricas[idx].serie.push({ data: newDate || getTodayBR(), valor: newVal });
          }
        });
        ctx.showToast("Nova medição registrada com sucesso!");
      });
    }

    // Bind events — Novo Registro na Linha do Tempo
    var toggleTlBtn = container.querySelector('[data-action="toggle-add-timeline"]');
    if (toggleTlBtn) {
      toggleTlBtn.addEventListener("click", function () {
        showAddTimelineForm = !showAddTimelineForm;
        render(container, ctx);
      });
    }

    var saveTlBtn = container.querySelector('[data-action="save-timeline-entry"]');
    if (saveTlBtn) {
      saveTlBtn.addEventListener("click", function () {
        var dVal = (container.querySelector("#tl-date").value || "").trim() || getTodayBR();
        var tVal = container.querySelector("#tl-type").value || "Retorno";
        var rVal = (container.querySelector("#tl-resumo").value || "").trim();
        if (!rVal) {
          ctx.showToast("Escreva um resumo clínico antes de adicionar à linha do tempo.");
          return;
        }
        showAddTimelineForm = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.historico.push({
            data: dVal,
            tipo: tVal,
            resumo: rVal,
            destaques: ["Registro manual do médico"]
          });
        });
        ctx.showToast("Registro adicionado à linha do tempo!");
      });
    }

    // Bind events — Remarcação
    var remBtn = container.querySelector('[data-action="toggle-remarcacao"]');
    if (remBtn) {
      remBtn.addEventListener("click", function () {
        showRemarcacaoCard = !showRemarcacaoCard;
        render(container, ctx);
      });
    }

    var copyRemBtn = container.querySelector('[data-action="copy-remarcacao"]');
    if (copyRemBtn) {
      copyRemBtn.addEventListener("click", function () {
        ctx.copyText(buildReceptionWhatsApp(sp), "Mensagem de remarcação copiada para o WhatsApp!");
      });
    }

    var simLinkBtn = container.querySelector('[data-action="simular-link-paciente"]');
    if (simLinkBtn) {
      simLinkBtn.addEventListener("click", function () {
        showRemarcacaoCard = false;
        global.AppState.setModoTriagem("retorno");
        global.AppState.setActiveTab("pre-consulta");
        ctx.showToast("Simulando paciente abrindo o link de Retorno / Remarcação!");
      });
    }
  }

  global.HistoricoTab = {
    render: render
  };
})(window);
