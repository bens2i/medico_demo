/* painelMedico.js — Aba 2: Painel de Atendimento em 3 Níveis (Lista automática do Google Sheets + Exemplo Offline) */
(function (global) {
  "use strict";

  var triagesList = [];
  var isLoadingTriages = false;
  var triagesError = "";
  var hasAttemptedAutoLoad = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatIsoDateShort(iso) {
    if (!iso) return "";
    var s = String(iso);
    if (s.length >= 16 && s.indexOf("T") !== -1) {
      var d = s.slice(0, 10).split("-");
      var t = s.slice(11, 16);
      if (d.length === 3) return d[2] + "/" + d[1] + "/" + d[0] + " " + t;
    }
    return s;
  }

  function renderAnamnesisCard(label, value, prevValue, isRetorno, isChanged, riskLevel, manejo) {
    var itemClass = "anamnesis-item";
    if (riskLevel === "alto") itemClass += " is-risk-high";
    else if (riskLevel === "moderado") itemClass += " is-risk-mod";
    else if (isChanged) itemClass += " is-changed";

    var badges = "";
    if (riskLevel === "alto") {
      badges += '<span class="badge badge-risk-high">RISCO ALTO</span>';
    } else if (riskLevel === "moderado") {
      badges += '<span class="badge badge-risk-mod">ATENÇÃO</span>';
    }
    if (isChanged) {
      badges += '<span class="badge badge-change">ALTERADO</span>';
    } else if (!riskLevel) {
      badges += '<span class="badge badge-neutral">' + (isRetorno ? 'Mantido' : 'Informado') + '</span>';
    }

    var html =
      '<div class="' + itemClass + '">' +
        '<div class="badges-row">' + badges + '</div>' +
        '<div><strong>' + escapeHtml(label) + '</strong></div>' +
        '<div style="margin-top:4px;">' + escapeHtml(value || "(não informado)").replace(/\n/g, "<br>") + '</div>';

    if (isRetorno && isChanged && prevValue) {
      html += '<div style="margin-top:4px;font-size:0.84rem;opacity:0.85;"><strong>Anterior:</strong> ' + escapeHtml(prevValue) + '</div>';
    }
    if (manejo) {
      html += '<div style="margin-top:4px;font-size:0.84rem;"><strong>Manejo:</strong> ' + escapeHtml(manejo) + '</div>';
    }
    html += '</div>';
    return html;
  }

  function fetchTriagesFromSheets(container, ctx, showToastOnDone) {
    if (!global.SheetsClient || !global.SheetsClient.isConfigured()) {
      triagesError = "Endpoint do Google Apps Script não configurado em js/config.js.";
      render(container, ctx);
      return;
    }
    isLoadingTriages = true;
    triagesError = "";
    render(container, ctx);

    global.SheetsClient.listTriages({ limit: 30 })
      .then(function (list) {
        isLoadingTriages = false;
        triagesList = list || [];
        render(container, ctx);
        if (showToastOnDone) {
          ctx.showToast("Lista de triagens atualizada (" + triagesList.length + " registro(s)).");
        }
      })
      .catch(function (err) {
        isLoadingTriages = false;
        triagesError = (err && err.message) || "Erro ao carregar triagens do Google Sheets.";
        render(container, ctx);
      });
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var tri = spState.triagemAtual;
    var modo = spState.modoTriagem;
    var isRetorno = modo === "retorno";

    var perguntasAtivas = Array.isArray(spState.perguntasConfig) ? spState.perguntasConfig : sp.perguntasEspecificas;
    var baseAnterior = spState.baseAnterior || sp.triagemBaseAnterior;
    var selectedPatient = global.AppState.getSelectedPatient(sp, spState) || sp.paciente;
    var cad = tri.dadosCadastrais || selectedPatient || {};
    var idadeCalc = global.ClinicalEngine.calculateAgeText(cad.dataNascimento, sp.paciente.idade);

    var risks = global.ClinicalEngine.evaluateRisks(sp, tri, perguntasAtivas);
    var diff = global.ClinicalEngine.computeClinicalDiff(sp, tri, modo, {
      perguntas: perguntasAtivas,
      baseAnterior: baseAnterior
    });
    var prontuarioText = global.ClinicalEngine.buildProntuarioText(sp, tri, modo, risks, diff);

    var riskByKey = {};
    for (var r = 0; r < risks.length; r++) {
      riskByKey[risks[r].sourceKey] = risks[r];
    }

    var importMeta = spState.triagemImportadaMeta;
    var sheetsConfigured = Boolean(global.SheetsClient && global.SheetsClient.isConfigured());
    var html = '<div class="stack">';

    // 0. Card de Triagens Recebidas do Google Sheets (+ Carregar Exemplo offline)
    html +=
      '<div class="card stack" id="medico-sheets-triages">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Triagens Recebidas (Google Sheets)</h2>' +
            '<p class="card-subtitle">' +
              (importMeta
                ? 'Última triagem carregada: <strong>' + escapeHtml(importMeta.origem) + '</strong> (' + escapeHtml(importMeta.pacienteNome) + ' • ' + (importMeta.modo === "retorno" ? "Retorno" : "1ª Consulta") + ').'
                : 'Selecione uma triagem enviada pelo paciente na lista abaixo ou use o botão de exemplo offline.') +
            '</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="refresh-sheets-triages"' + (isLoadingTriages ? ' disabled' : '') + '>' +
              (isLoadingTriages ? 'Atualizando...' : 'Atualizar Lista') +
            '</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="load-demo-example">Carregar Exemplo</button>' +
          '</div>' +
        '</div>';

    if (!sheetsConfigured) {
      html +=
        '<div class="callout-info" role="note">' +
          '<strong>Modo offline / sem endpoint:</strong> informe <code>APPS_SCRIPT_URL</code> em <code>js/config.js</code> para puxar triagens do Google Sheets, ou clique em <strong>Carregar Exemplo</strong>.' +
        '</div>';
    } else if (triagesError) {
      html +=
        '<div class="risk-item" role="alert">' +
          '<strong>Falha ao carregar triagens:</strong> ' + escapeHtml(triagesError) +
        '</div>';
    } else if (isLoadingTriages) {
      html += '<div class="prev-value-box">Carregando triagens recebidas da planilha...</div>';
    } else if (triagesList.length === 0) {
      html += '<div class="prev-value-box">Nenhuma triagem recebida ainda na aba <code>Triagens</code> do Google Sheets.</div>';
    } else {
      html += '<div class="triage-list" role="list">';
      for (var t = 0; t < triagesList.length; t++) {
        var tr = triagesList[t];
        html +=
          '<button type="button" class="triage-list-item" data-action="select-sheet-triage" data-triage-idx="' + t + '">' +
            '<div>' +
              '<strong>' + escapeHtml(tr.pacienteNome || "Paciente sem nome") + '</strong>' +
              '<div style="font-size:0.82rem;color:var(--text-secondary);">' +
                escapeHtml(tr.especialidadeId) + ' • ' + (tr.modo === "retorno" ? "Retorno" : "1ª Consulta") +
                (tr.criadoEm ? ' • ' + escapeHtml(formatIsoDateShort(tr.criadoEm)) : '') +
              '</div>' +
            '</div>' +
            '<span class="badge badge-change">Abrir Triagem</span>' +
          '</button>';
      }
      html += '</div>';
    }

    html += '</div>';

    // =========================================================================
    // NÍVEL 1 (TOPO — LEITURA RÁPIDA): Identificação + Riscos + Mudanças
    // =========================================================================

    html +=
      '<div class="card stack">' +
        '<div class="card-header" style="margin-bottom:4px;">' +
          '<div>' +
            '<h2 class="card-title">' + escapeHtml(cad.nome || sp.paciente.nome) + '</h2>' +
            '<p class="card-subtitle">' +
              '<strong>' + escapeHtml(idadeCalc) + '</strong>' +
              (cad.dataNascimento ? ' • Nascimento: ' + escapeHtml(cad.dataNascimento) : '') +
              (isRetorno && (cad.ultimaConsulta || sp.paciente.ultimaConsulta)
                ? ' • Última consulta: ' + escapeHtml(cad.ultimaConsulta || sp.paciente.ultimaConsulta)
                : '') +
            '</p>' +
          '</div>' +
          '<span class="badge ' + (isRetorno ? 'badge-change' : 'badge-ok') + '">' +
            (isRetorno ? 'Retorno' : '1ª Consulta') +
          '</span>' +
        '</div>' +
        '<div class="patient-id-grid">' +
          '<div class="patient-id-field">' +
            '<span class="patient-id-label">Escola onde estuda / Ocupação</span>' +
            '<div>' + escapeHtml(cad.escolaOuOcupacao || "Não informado") + '</div>' +
          '</div>' +
          '<div class="patient-id-field">' +
            '<span class="patient-id-label">Atividades que pratica</span>' +
            '<div>' + escapeHtml(cad.atividades || "Não informado") + '</div>' +
          '</div>' +
          '<div class="patient-id-field" style="grid-column:1 / -1;">' +
            '<span class="patient-id-label">Endereço</span>' +
            '<div>' + escapeHtml(cad.endereco || "Não informado") + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    // 1B. Card "Resumo do que se atentar" (Riscos e Manejo)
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

    // 1C. Card "Mudanças desde a última consulta" (Diff Clínico)
    html +=
      '<div class="card card-change">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Mudanças desde a última consulta (Diff Clínico)</h2>' +
            '<p class="card-subtitle">' +
              (isRetorno
                ? 'Comparativo automático com a visita anterior (' + escapeHtml(cad.ultimaConsulta || sp.paciente.ultimaConsulta) + ').'
                : 'Atendimento em modo 1ª Consulta (sem comparativo anterior).') +
            '</p>' +
          '</div>' +
          '<span class="badge badge-change">' + diff.changesList.length + ' mudança(s)</span>' +
        '</div>' +
        '<div class="stack">';

    if (!isRetorno) {
      html += '<div class="prev-value-box">Alternando para o modo <strong>Retorno / Remarcação</strong> na Aba 1, este card destaca exatamente o que mudou desde a última consulta.</div>';
    } else if (diff.changesList.length === 0) {
      html += '<div class="prev-value-box">Nenhuma alteração informada pelo paciente em relação à consulta anterior.</div>';
    } else {
      for (var c = 0; c < diff.changesList.length; c++) {
        var ch = diff.changesList[c];
        var alsoRisk = riskByKey[ch.sourceKey];
        html +=
          '<div class="change-item">' +
            '<div class="badges-row">' +
              '<span class="badge badge-change">' + escapeHtml(ch.tipo.toUpperCase()) + '</span>' +
              (alsoRisk
                ? '<span class="badge ' + (alsoRisk.nivel === "alto" ? 'badge-risk-high' : 'badge-risk-mod') + '">RISCO</span>'
                : '') +
            '</div>' +
            '<div><strong>' + escapeHtml(ch.campo) + '</strong></div>' +
            '<div style="font-size:0.88rem;margin-top:4px;"><strong>Atual:</strong> ' + escapeHtml(ch.atual) + '</div>' +
            '<div style="font-size:0.84rem;opacity:0.85;"><strong>Anterior:</strong> ' + escapeHtml(ch.anterior) + '</div>' +
          '</div>';
      }
    }
    html += '</div></div>';

    // =========================================================================
    // NÍVEL 2 (CORPO PRINCIPAL): Ficha Completa da Anamnese
    // =========================================================================
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Ficha Completa da Anamnese</h2>' +
            '<p class="card-subtitle">Todas as respostas organizadas por seção, com destaque visual automático para alterações e riscos.</p>' +
          '</div>' +
        '</div>' +
        '<h3 class="card-title" style="font-size:0.95rem;color:var(--text-secondary);">Dados Gerais de Saúde</h3>' +
        '<div class="stack">';

    var baseItems = [
      { key: "queixa", label: "Queixa principal / Motivo da consulta", val: tri.queixaAtual, prev: baseAnterior.queixaAnterior },
      { key: "medicamentos", label: "Medicamentos em uso", val: (tri.medicamentos || []).join(", "), prev: (baseAnterior.medicamentos || []).join(", ") },
      { key: "alergias", label: "Alergias conhecidas", val: (tri.alergias || []).join(", "), prev: (baseAnterior.alergias || []).join(", ") },
      { key: "condicoesCronicas", label: "Condições crônicas / Comorbidades", val: (tri.condicoesCronicas || []).join(", "), prev: (baseAnterior.condicoesCronicas || []).join(", ") }
    ];

    for (var bi = 0; bi < baseItems.length; bi++) {
      var bItem = baseItems[bi];
      var bRisk = riskByKey[bItem.key];
      html += renderAnamnesisCard(
        bItem.label,
        bItem.val,
        bItem.prev,
        isRetorno,
        Boolean(diff.changedKeys[bItem.key]),
        bRisk ? bRisk.nivel : null,
        bRisk ? bRisk.orientacaoManejo : ""
      );
    }

    html +=
        '</div>' +
        '<h3 class="card-title" style="font-size:0.95rem;color:var(--text-secondary);margin-top:6px;">Perguntas Específicas — ' + escapeHtml(sp.nome) + '</h3>' +
        '<div class="stack">';

    var respsEsp = tri.respostasEspecificas || {};
    for (var pi = 0; pi < perguntasAtivas.length; pi++) {
      var p = perguntasAtivas[pi];
      var pRisk = riskByKey[p.id];
      html += renderAnamnesisCard(
        p.label,
        respsEsp[p.id] !== undefined ? respsEsp[p.id] : p.respostaAnterior,
        p.respostaAnterior,
        isRetorno,
        Boolean(diff.changedKeys[p.id]),
        pRisk ? pRisk.nivel : null,
        pRisk ? pRisk.orientacaoManejo : ""
      );
    }
    html += '</div></div>';

    // =========================================================================
    // NÍVEL 3 (SECUNDÁRIO / RECOLHÍVEL): Exportação para Prontuário
    // =========================================================================
    var textoAtualProntuario = (spState.prontuarioEditado !== null && spState.prontuarioEditado !== undefined)
      ? spState.prontuarioEditado
      : prontuarioText;

    html +=
      '<details class="card collapsible-card" id="prontuario-collapsible">' +
        '<summary>Exportação para Prontuário (Texto Estruturado)</summary>' +
        '<div class="stack" style="margin-top:12px;">' +
          '<p class="card-subtitle">Você pode editar livremente abaixo antes de copiar para o seu sistema de prontuário eletrônico.</p>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-primary" data-action="copy-prontuario">Copiar para o Prontuário</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-prontuario">Restaurar Automático</button>' +
          '</div>' +
          '<textarea class="form-textarea preview-box" id="prontuario-editor" rows="16" aria-label="Resumo editável para o prontuário">' + escapeHtml(textoAtualProntuario) + '</textarea>' +
        '</div>' +
      '</details>';

    html += '</div>';
    container.innerHTML = html;

    // Carregamento automático inicial do Google Sheets quando configurado
    if (sheetsConfigured && !hasAttemptedAutoLoad) {
      hasAttemptedAutoLoad = true;
      fetchTriagesFromSheets(container, ctx, false);
    }

    var refreshBtn = container.querySelector('[data-action="refresh-sheets-triages"]');
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        fetchTriagesFromSheets(container, ctx, true);
      });
    }

    var selectTriageBtns = container.querySelectorAll('[data-action="select-sheet-triage"]');
    for (var stIdx = 0; stIdx < selectTriageBtns.length; stIdx++) {
      selectTriageBtns[stIdx].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-triage-idx"));
        var chosen = triagesList[idx];
        if (!chosen) return;
        try {
          global.AppState.importTriagemFromTriageJson(
            chosen,
            "Google Sheets (" + (chosen.triagemId || "Triagem") + ")"
          );
          ctx.showToast("Triagem carregada do Google Sheets!");
        } catch (err) {
          ctx.showToast("Erro ao carregar triagem: " + ((err && err.message) || "formato inválido."));
        }
      });
    }

    var demoBtn = container.querySelector('[data-action="load-demo-example"]');
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        var clinicCfg = global.AppState.getClinicConfig();
        var linkPayload = global.LinkCodec.buildLinkPayloadFromState(sp, spState, "retorno", clinicCfg, selectedPatient);
        var riskMap = {};
        for (var k = 0; k < perguntasAtivas.length; k++) {
          if (perguntasAtivas[k].regraRisco) {
            riskMap[perguntasAtivas[k].id] = perguntasAtivas[k].regraRisco;
          }
        }
        var answers = [];
        var triggeredOne = false;
        for (var idx = 0; idx < linkPayload.q.length; idx++) {
          var q = linkPayload.q[idx];
          var ant = q.a || "";
          var val = ant;
          var st = "mantido";
          if (q.i === "queixa") {
            val = (ant ? ant + " — " : "") + "Piora recente dos sintomas na última semana";
            st = "alterado";
          } else if (!triggeredOne && q.s === "e" && riskMap[q.i] && riskMap[q.i].gatilhos && riskMap[q.i].gatilhos.length > 0) {
            val = riskMap[q.i].gatilhos[0];
            st = "alterado";
            triggeredOne = true;
          }
          answers.push({
            id: q.i,
            secao: q.s === "b" ? "base" : "especifica",
            pergunta: q.l,
            tipo: q.t,
            opcoes: q.o,
            valorAnterior: ant,
            valorAtual: val,
            status: st
          });
        }
        var updatedReg = JSON.parse(JSON.stringify(linkPayload.p));
        updatedReg.atv = (updatedReg.atv ? updatedReg.atv + " + " : "") + "Iniciou caminhada diária";
        var samplePayload = global.LinkCodec.buildTriagePayload(linkPayload, answers, sp.nome, updatedReg);
        global.AppState.importTriagemFromTriageJson(samplePayload, "Exemplo Offline");
        ctx.showToast("Exemplo carregado com alterações de rotina e alertas de risco!");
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
