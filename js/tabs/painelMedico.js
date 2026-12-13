/* painelMedico.js — Aba 2: Painel do Médico (Resumo de Riscos + Mudanças de Rotina + Prontuário) */
(function (global) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var tri = spState.triagemAtual;
    var modo = spState.modoTriagem;

    var perguntasAtivas = Array.isArray(spState.perguntasConfig) ? spState.perguntasConfig : sp.perguntasEspecificas;
    var baseAnterior = spState.baseAnterior || sp.triagemBaseAnterior;

    var risks = global.ClinicalEngine.evaluateRisks(sp, tri, perguntasAtivas);
    var diff = global.ClinicalEngine.computeClinicalDiff(sp, tri, modo, {
      perguntas: perguntasAtivas,
      baseAnterior: baseAnterior
    });
    var prontuarioText = global.ClinicalEngine.buildProntuarioText(sp, tri, modo, risks, diff);

    var riskKeys = {};
    for (var r = 0; r < risks.length; r++) {
      riskKeys[risks[r].sourceKey] = risks[r].nivel;
    }

    var importMeta = spState.triagemImportadaMeta;
    var html = '<div class="stack">';

    // 0. Card de Upload do CSV Preenchido pelo Paciente
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Receber CSV Preenchido pelo Paciente</h2>' +
            '<p class="card-subtitle">' +
              (importMeta
                ? 'Último arquivo carregado: <strong>' + escapeHtml(importMeta.origem) + '</strong> (' + escapeHtml(importMeta.pacienteNome) + ' • ' + (importMeta.modo === "retorno" ? "Retorno" : "1ª Consulta") + ').'
                : 'Suba o arquivo .csv devolvido pelo paciente para atualizar automaticamente Riscos, Mudanças e Prontuário.') +
            '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="load-demo-csv">Carregar CSV Exemplo</button>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="medico-csv-upload">Selecionar arquivo .csv do paciente</label>' +
          '<input type="file" id="medico-csv-upload" class="form-control" accept=".csv,text/csv">' +
        '</div>' +
      '</div>';

    // 1. Card de Risco / Manejo (Topo)
    html +=
      '<div class="card card-risk">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Resumo do que se atentar (Riscos e Manejo)</h2>' +
            '<p class="card-subtitle">Agrupamento automático de alergias e respostas que atingiram gatilhos clínicos.</p>' +
          '</div>' +
          '<span class="badge ' + (risks.length > 0 ? 'badge-risk-high' : 'badge-ok') + '">' +
            (risks.length > 0 ? risks.length + ' ponto(s) de atenção' : 'Sem alertas críticos') +
          '</span>' +
        '</div>' +
        '<div class="stack">';

    if (risks.length === 0) {
      html += '<div class="prev-value-box">Nenhum gatilho de risco disparado na triagem atual.</div>';
    } else {
      for (var i = 0; i < risks.length; i++) {
        var item = risks[i];
        var isChanged = Boolean(diff.changedKeys[item.sourceKey]);
        html +=
          '<div class="risk-item ' + (item.nivel === "moderado" ? 'is-moderado' : '') + '">' +
            '<div class="badges-row">' +
              '<span class="badge ' + (item.nivel === "alto" ? 'badge-risk-high' : 'badge-risk-mod') + '">' +
                (item.nivel === "alto" ? 'RISCO ALTO' : 'ATENÇÃO') +
              '</span>' +
              (isChanged ? '<span class="badge badge-change">NOVO / ALTERADO</span>' : '') +
            '</div>' +
            '<div><strong>' + escapeHtml(item.label) + ':</strong> ' + escapeHtml(item.resposta) + '</div>' +
            '<div style="margin-top:4px;font-size:0.88rem;"><strong>Manejo sugerido:</strong> ' + escapeHtml(item.orientacaoManejo) + '</div>' +
          '</div>';
      }
    }
    html += '</div></div>';

    // 2. Card de Mudanças de Rotina / Diff Clínico (Cor distinta)
    html +=
      '<div class="card card-change">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Mudanças desde a última consulta (Diff Clínico)</h2>' +
            '<p class="card-subtitle">' +
              (modo === "retorno"
                ? 'Comparativo automático com a visita de ' + escapeHtml(sp.paciente.ultimaConsulta) + '.'
                : 'Atendimento em modo 1ª Consulta (sem comparativo anterior).') +
            '</p>' +
          '</div>' +
          '<span class="badge badge-change">' + diff.changesList.length + ' mudança(s)</span>' +
        '</div>' +
        '<div class="stack">';

    if (modo !== "retorno") {
      html += '<div class="prev-value-box">Alternando para o modo <strong>Retorno / Remarcação</strong> na Aba 1, este card destaca exatamente o que mudou desde a última consulta.</div>';
    } else if (diff.changesList.length === 0) {
      html += '<div class="prev-value-box">Nenhuma alteração informada pelo paciente em relação à consulta anterior.</div>';
    } else {
      for (var c = 0; c < diff.changesList.length; c++) {
        var ch = diff.changesList[c];
        var alsoRisk = riskKeys[ch.sourceKey];
        html +=
          '<div class="change-item">' +
            '<div class="badges-row">' +
              '<span class="badge badge-change">' + escapeHtml(ch.tipo.toUpperCase()) + '</span>' +
              (alsoRisk
                ? '<span class="badge ' + (alsoRisk === "alto" ? 'badge-risk-high' : 'badge-risk-mod') + '">RISCO</span>'
                : '') +
            '</div>' +
            '<div><strong>' + escapeHtml(ch.campo) + '</strong></div>' +
            '<div style="font-size:0.88rem;margin-top:4px;"><strong>Atual:</strong> ' + escapeHtml(ch.atual) + '</div>' +
            '<div style="font-size:0.84rem;color:var(--text-secondary);"><strong>Anterior:</strong> ' + escapeHtml(ch.anterior) + '</div>' +
          '</div>';
      }
    }
    html += '</div></div>';

    // 3. Texto Editável para Prontuário (1 clique)
    var textoAtualProntuario = (spState.prontuarioEditado !== null && spState.prontuarioEditado !== undefined)
      ? spState.prontuarioEditado
      : prontuarioText;

    html +=
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Resumo Estruturado para o Prontuário</h2>' +
            '<p class="card-subtitle">Você pode editar livremente abaixo para incluir achados e condutas da consulta antes de copiar.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-prontuario">Restaurar Automático</button>' +
            '<button type="button" class="btn btn-primary" data-action="copy-prontuario">Copiar para o Prontuário</button>' +
          '</div>' +
        '</div>' +
        '<textarea class="form-textarea preview-box" id="prontuario-editor" rows="16" aria-label="Resumo editável para o prontuário">' + escapeHtml(textoAtualProntuario) + '</textarea>' +
      '</div>';

    html += '</div>';
    container.innerHTML = html;

    var csvUploadEl = container.querySelector("#medico-csv-upload");
    if (csvUploadEl) {
      csvUploadEl.addEventListener("change", function () {
        var file = this.files && this.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          try {
            var parsed = global.CsvCodec.parseTriagem(ev.target.result);
            global.AppState.importTriagemFromCsvPayload(parsed, file.name);
            ctx.showToast("CSV do paciente importado! Riscos, Mudanças e Prontuário atualizados.");
          } catch (err) {
            ctx.showToast("Erro ao ler CSV: " + (err && err.message ? err.message : "arquivo inválido."));
          }
        };
        reader.readAsText(file, "UTF-8");
      });
    }

    var demoCsvBtn = container.querySelector('[data-action="load-demo-csv"]');
    if (demoCsvBtn) {
      demoCsvBtn.addEventListener("click", function () {
        var payload = global.CsvCodec.buildTriagemPayloadFromState(sp, spState, "retorno");
        // Simula alterações reais do paciente no CSV de retorno (incluindo gatilho de risco)
        for (var idx = 0; idx < payload.perguntas.length; idx++) {
          var q = payload.perguntas[idx];
          if (q.id === "queixa") {
            q.resposta_atual = (q.resposta_anterior ? q.resposta_anterior + " — " : "") + "Piora recente dos sintomas na última semana";
            q.status_diff = "alterado";
          } else if (q.secao === "especifica" && q.regraRisco && q.regraRisco.gatilhos && q.regraRisco.gatilhos.length > 0) {
            q.resposta_atual = q.regraRisco.gatilhos[0];
            q.status_diff = "alterado";
            break;
          }
        }
        var csvStr = global.CsvCodec.serializeTriagem(payload);
        var parsed = global.CsvCodec.parseTriagem(csvStr);
        global.AppState.importTriagemFromCsvPayload(parsed, "triagem_exemplo_" + sp.id + ".csv");
        ctx.showToast("CSV de exemplo carregado com alterações e alertas de risco!");
      });
    }

    var editorEl = container.querySelector("#prontuario-editor");
    if (editorEl) {
      editorEl.addEventListener("input", function () {
        var val = this.value;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.prontuarioEditado = val;
        }, { silent: true });
      });
    }

    var resetProntBtn = container.querySelector('[data-action="reset-prontuario"]');
    if (resetProntBtn) {
      resetProntBtn.addEventListener("click", function () {
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.prontuarioEditado = null;
        });
        ctx.showToast("Resumo restaurado a partir dos dados da triagem.");
      });
    }

    var copyBtn = container.querySelector('[data-action="copy-prontuario"]');
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var textToCopy = editorEl ? editorEl.value : textoAtualProntuario;
        ctx.copyText(textToCopy, "Resumo copiado para o prontuário!");
      });
    }
  }

  global.PainelMedicoTab = {
    render: render
  };
})(window);
