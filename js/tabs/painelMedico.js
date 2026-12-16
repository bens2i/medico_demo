/* painelMedico.js — Aba 2: Painel de Atendimento em 3 Níveis (Identificação + Riscos/Mudanças -> Ficha Completa -> Prontuário Recolhível) */
(function (global) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
    var html = '<div class="stack">';

    // 0. Card de Upload / Drag-and-Drop do arquivo .json devolvido pelo paciente
    html +=
      '<div class="card stack" id="medico-json-dropzone">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Receber Triagem do Paciente (.json)</h2>' +
            '<p class="card-subtitle">' +
              (importMeta
                ? 'Último arquivo carregado: <strong>' + escapeHtml(importMeta.origem) + '</strong> (' + escapeHtml(importMeta.pacienteNome) + ' • ' + (importMeta.modo === "retorno" ? "Retorno" : "1ª Consulta") + ').'
                : 'Arraste e solte aqui ou selecione o arquivo <strong>.json</strong> devolvido pelo paciente para carregar a Ficha Completa, Riscos e Mudanças.') +
            '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="load-demo-json">Carregar JSON Exemplo</button>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="medico-json-upload">Selecionar ou arrastar arquivo .json da triagem</label>' +
          '<input type="file" id="medico-json-upload" class="form-control" accept=".json,application/json">' +
        '</div>' +
      '</div>';

    // =========================================================================
    // NÍVEL 1 (TOPO — LEITURA RÁPIDA): Identificação + Riscos + Mudanças
    // =========================================================================

    // 1A. Cartão de Identificação do Paciente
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
            '<button type="button" class="btn btn-change" data-action="download-consulta-json">Baixar .json da Consulta</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-prontuario">Restaurar Automático</button>' +
          '</div>' +
          '<textarea class="form-textarea preview-box" id="prontuario-editor" rows="16" aria-label="Resumo editável para o prontuário">' + escapeHtml(textoAtualProntuario) + '</textarea>' +
        '</div>' +
      '</details>';

    html += '</div>';
    container.innerHTML = html;

    // Bind events — Upload e Drag-and-Drop de arquivo .json
    function processJsonFile(file) {
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          global.AppState.importTriagemFromTriageJson(ev.target.result, file.name);
          ctx.showToast("Triagem .json carregada! Ficha Completa, Riscos e Mudanças atualizados.");
        } catch (err) {
          ctx.showToast("Erro ao ler .json: " + (err && err.message ? err.message : "arquivo inválido."));
        }
      };
      reader.readAsText(file, "UTF-8");
    }

    var jsonUploadEl = container.querySelector("#medico-json-upload");
    if (jsonUploadEl) {
      jsonUploadEl.addEventListener("change", function () {
        var file = this.files && this.files[0];
        processJsonFile(file);
      });
    }

    var dropzoneEl = container.querySelector("#medico-json-dropzone");
    if (dropzoneEl) {
      dropzoneEl.addEventListener("dragover", function (e) {
        e.preventDefault();
        dropzoneEl.classList.add("card-change");
      });
      dropzoneEl.addEventListener("dragleave", function () {
        dropzoneEl.classList.remove("card-change");
      });
      dropzoneEl.addEventListener("drop", function (e) {
        e.preventDefault();
        dropzoneEl.classList.remove("card-change");
        var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        processJsonFile(file);
      });
    }

    var demoJsonBtn = container.querySelector('[data-action="load-demo-json"]');
    if (demoJsonBtn) {
      demoJsonBtn.addEventListener("click", function () {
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
        var sampleJson = global.LinkCodec.buildTriageJsonPayload(linkPayload, answers, sp.nome, updatedReg);
        var sampleName = global.LinkCodec.buildTriageJsonFilename(sampleJson.paciente.nome, sampleJson.dataEnvio);
        global.AppState.importTriagemFromTriageJson(sampleJson, sampleName);
        ctx.showToast("JSON de exemplo carregado com alterações de rotina e alertas de risco!");
      });
    }

    var downloadJsonBtn = container.querySelector('[data-action="download-consulta-json"]');
    if (downloadJsonBtn) {
      downloadJsonBtn.addEventListener("click", function () {
        var consultaJson = global.AppState.buildCurrentConsultationTriageJson();
        if (!consultaJson) return;
        var fname = global.LinkCodec.buildTriageJsonFilename(consultaJson.paciente.nome, consultaJson.dataEnvio);
        global.LinkCodec.downloadTriageJson(fname, consultaJson);
        ctx.showToast("Arquivo " + fname + " baixado para arquivamento e uso futuro no retorno!");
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
