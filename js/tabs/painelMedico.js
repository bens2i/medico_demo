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

    var risks = global.ClinicalEngine.evaluateRisks(sp, tri);
    var diff = global.ClinicalEngine.computeClinicalDiff(sp, tri, modo);
    var prontuarioText = global.ClinicalEngine.buildProntuarioText(sp, tri, modo, risks, diff);

    var riskKeys = {};
    for (var r = 0; r < risks.length; r++) {
      riskKeys[risks[r].sourceKey] = risks[r].nivel;
    }

    var html = '<div class="stack">';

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

    // 3. Texto Limpo para Prontuário (1 clique)
    html +=
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Resumo Estruturado para o Prontuário</h2>' +
            '<p class="card-subtitle">Pronto para colar no prontuário eletrônico atual da clínica em 1 clique.</p>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="copy-prontuario">Copiar para o Prontuário</button>' +
        '</div>' +
        '<pre class="preview-box" id="prontuario-preview">' + escapeHtml(prontuarioText) + '</pre>' +
      '</div>';

    html += '</div>';
    container.innerHTML = html;

    var copyBtn = container.querySelector('[data-action="copy-prontuario"]');
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        ctx.copyText(prontuarioText, "Resumo copiado para o prontuário!");
      });
    }
  }

  global.PainelMedicoTab = {
    render: render
  };
})(window);
