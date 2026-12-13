/* historico.js — Aba 4: Linha do tempo, Tabela Evolutiva de Exames, Importação Simulada e Remarcação */
(function (global) {
  "use strict";

  var showImportPanel = false;
  var showRemarcacaoCard = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

    var html = '<div class="stack">';

    // 1. Tabela Evolutiva de Exames + Botão Importar Laudo Simulado
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Tabela Evolutiva de Resultados de Exames</h2>' +
            '<p class="card-subtitle">Comparativo automático frente às faixas de referência e variação em relação ao exame anterior.</p>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="toggle-import">' +
            (exames.laudoImportado ? 'Novo Exame Já Importado' : 'Simular Importação de Novo Exame') +
          '</button>' +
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
      html += '</tr>';
    }

    html += '</tbody></table></div>';

    // Nota Técnica Obrigatória sobre Agente de IA
    html +=
      '<div class="callout-info" role="note">' +
        '<strong>Nota sobre leitura automática de exames (Implementação Real vs. Demo):</strong>' +
        'Nesta demonstração estática, a importação de exames é simulada localmente. Em um consultório real, a forma mais confiável de ler diferentes tipos de exames é adicionar um agente de IA (com conferência rápida da equipe antes de salvar). A extração puramente programática (sem IA) enfrenta limitações práticas importantes: cada laboratório utiliza um layout diferente de PDF, pacientes frequentemente enviam fotos tiradas pelo celular ou arquivos escaneados sem texto selecionável, e exames de imagem/laudos descritivos não seguem um padrão fixo de tabela. O agente de IA resolve essa variedade estruturando os resultados automaticamente no histórico do paciente.' +
      '</div>';

    html += '</div>';

    // 2. Indicadores de Evolução (Métricas)
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Indicadores de Evolução Clínica</h2>' +
            '<p class="card-subtitle">Acompanhamento longitudinal dos últimos 12–18 meses.</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">';

    for (var m = 0; m < sp.metricasHistorico.length; m++) {
      var met = sp.metricasHistorico[m];
      html +=
        '<div class="metric-card">' +
          '<strong>' + escapeHtml(met.nome) + ' (' + escapeHtml(met.unidade) + ')</strong>' +
          '<div class="metric-series">';
      for (var s = 0; s < met.serie.length; s++) {
        var pt = met.serie[s];
        html +=
          '<div class="metric-point">' +
            '<div style="font-size:0.75rem;color:var(--text-muted);">' + escapeHtml(pt.data) + '</div>' +
            '<div style="font-size:1.05rem;font-weight:700;">' + escapeHtml(pt.valor) + '</div>' +
          '</div>';
      }
      html += '</div></div>';
    }
    html += '</div></div>';

    // 3. Linha do Tempo + Fluxo de Remarcação
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Linha do Tempo do Paciente</h2>' +
            '<p class="card-subtitle">Consultas, retornos, exames importados e kits enviados.</p>' +
          '</div>' +
          '<button type="button" class="btn btn-change" data-action="toggle-remarcacao">Agendar Retorno e Enviar Nova Triagem</button>' +
        '</div>';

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

    // Bind events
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
