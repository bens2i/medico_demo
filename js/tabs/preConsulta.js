/* preConsulta.js — Aba 1: Pré-Consulta (1ª Consulta vs Retorno/Remarcação) */
(function (global) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseListText(text) {
    return String(text || "")
      .split(/\n|;/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var tri = spState.triagemAtual;
    var base = sp.triagemBaseAnterior;
    var isRetorno = spState.modoTriagem === "retorno";

    var html = '<div class="stack">';

    // Cabeçalho do Paciente + Seletor de Modo
    html +=
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Pré-Consulta — Visão do Paciente</h2>' +
            '<p class="card-subtitle">' +
              'Paciente: <strong>' + escapeHtml(sp.paciente.nome) + '</strong> (' + escapeHtml(sp.paciente.idade) + ') • ' +
              'Última consulta: <strong>' + escapeHtml(sp.paciente.ultimaConsulta) + '</strong>' +
            '</p>' +
          '</div>' +
        '</div>' +
        '<div class="segmented-control" role="group" aria-label="Modo de triagem">' +
          '<button type="button" class="btn ' + (!isRetorno ? 'btn-primary' : 'btn-secondary') + '" data-action="set-modo" data-modo="primeira">' +
            '1ª Consulta (Completa)' +
          '</button>' +
          '<button type="button" class="btn ' + (isRetorno ? 'btn-primary' : 'btn-secondary') + '" data-action="set-modo" data-modo="retorno">' +
            'Retorno / Remarcação (Atualização)' +
          '</button>' +
        '</div>' +
      '</div>';

    // Blocos Base (Queixa, Medicamentos, Alergias, Condições Crônicas)
    var baseBlocks = [
      {
        key: "queixa",
        label: "Motivo principal / Queixa atual",
        prevText: base.queixaAnterior,
        currText: tri.queixaAtual,
        isList: false
      },
      {
        key: "medicamentos",
        label: "Medicamentos em uso contínuo (um por linha ou separado por ';')",
        prevText: (base.medicamentos || []).join("\n"),
        currText: (tri.medicamentos || []).join("\n"),
        isList: true
      },
      {
        key: "alergias",
        label: "Alergias conhecidas (um por linha ou separado por ';')",
        prevText: (base.alergias || []).join("\n"),
        currText: (tri.alergias || []).join("\n"),
        isList: true
      },
      {
        key: "condicoesCronicas",
        label: "Condições crônicas / Diagnósticos prévios (um por linha ou separado por ';')",
        prevText: (base.condicoesCronicas || []).join("\n"),
        currText: (tri.condicoesCronicas || []).join("\n"),
        isList: true
      }
    ];

    html += '<div class="card"><div class="card-header"><div><h3 class="card-title">1. Dados Gerais de Saúde</h3>' +
      '<p class="card-subtitle">' +
        (isRetorno
          ? 'No modo Retorno, seus dados anteriores já vêm preenchidos. Clique em <strong>Alterar</strong> apenas no que mudou.'
          : 'Preencha todos os campos para sua primeira avaliação completa.') +
      '</p></div></div><div class="stack">';

    for (var i = 0; i < baseBlocks.length; i++) {
      var b = baseBlocks[i];
      var status = (tri.statusBlocos && tri.statusBlocos[b.key]) || "mantem";
      var editing = !isRetorno || status === "alterar";

      html += '<div class="form-group">';
      html += '<label class="form-label" for="base-' + b.key + '">' + escapeHtml(b.label) + '</label>';

      if (isRetorno && !editing) {
        html +=
          '<div class="prev-value-box">' +
            '<strong>Registrado na última consulta:</strong><br>' +
            escapeHtml(b.currText || "Nenhum informado").replace(/\n/g, "<br>") +
          '</div>';
      } else {
        html +=
          '<textarea id="base-' + b.key + '" class="form-textarea" data-base-field="' + b.key + '">' +
            escapeHtml(b.currText) +
          '</textarea>';
      }

      if (isRetorno) {
        html +=
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-sm ' + (status === "mantem" ? 'btn-primary' : 'btn-secondary') + '" ' +
              'data-action="toggle-base" data-key="' + b.key + '" data-status="mantem">Mantém igual</button>' +
            '<button type="button" class="btn btn-sm ' + (status === "alterar" ? 'btn-change' : 'btn-secondary') + '" ' +
              'data-action="toggle-base" data-key="' + b.key + '" data-status="alterar">Alterar</button>' +
          '</div>';
      }
      html += '</div>';
    }
    html += '</div></div>';

    // Perguntas Específicas da Especialidade
    html +=
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h3 class="card-title">2. Perguntas Específicas — ' + escapeHtml(sp.nome) + '</h3>' +
            '<p class="card-subtitle">Respostas com critérios de risco disparam alertas automáticos no Painel do Médico.</p>' +
          '</div>' +
        '</div>' +
        '<div class="stack">';

    for (var q = 0; q < sp.perguntasEspecificas.length; q++) {
      var p = sp.perguntasEspecificas[q];
      var qStatus = (tri.statusPerguntas && tri.statusPerguntas[p.id]) || "mantem";
      var qEditing = !isRetorno || qStatus === "alterar";
      var currVal = tri.respostasEspecificas[p.id] !== undefined ? tri.respostasEspecificas[p.id] : p.respostaAnterior;

      html += '<div class="form-group">';
      html += '<label class="form-label" for="q-' + p.id + '">' + escapeHtml(p.label) + '</label>';

      if (isRetorno && !qEditing) {
        html +=
          '<div class="prev-value-box">' +
            '<strong>Resposta mantida:</strong> ' + escapeHtml(currVal || "(não informado)") +
          '</div>';
      } else if (p.tipo === "select") {
        html += '<select id="q-' + p.id + '" class="form-select" data-question-id="' + p.id + '">';
        for (var o = 0; o < p.opcoes.length; o++) {
          var opt = p.opcoes[o];
          html += '<option value="' + escapeHtml(opt) + '"' + (opt === currVal ? ' selected' : '') + '>' + escapeHtml(opt) + '</option>';
        }
        html += '</select>';
      } else if (p.tipo === "radio") {
        html += '<div class="radio-group">';
        for (var r = 0; r < p.opcoes.length; r++) {
          var ropt = p.opcoes[r];
          html +=
            '<label class="radio-option">' +
              '<input type="radio" name="q-' + p.id + '" value="' + escapeHtml(ropt) + '" data-question-id="' + p.id + '"' + (ropt === currVal ? ' checked' : '') + '>' +
              '<span>' + escapeHtml(ropt) + '</span>' +
            '</label>';
        }
        html += '</div>';
      } else if (p.tipo === "textarea") {
        html += '<textarea id="q-' + p.id + '" class="form-textarea" data-question-id="' + p.id + '">' + escapeHtml(currVal) + '</textarea>';
      } else {
        html += '<input type="text" id="q-' + p.id + '" class="form-control" data-question-id="' + p.id + '" value="' + escapeHtml(currVal) + '">';
      }

      if (isRetorno) {
        html +=
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-sm ' + (qStatus === "mantem" ? 'btn-primary' : 'btn-secondary') + '" ' +
              'data-action="toggle-q" data-qid="' + p.id + '" data-status="mantem">Mantém igual</button>' +
            '<button type="button" class="btn btn-sm ' + (qStatus === "alterar" ? 'btn-change' : 'btn-secondary') + '" ' +
              'data-action="toggle-q" data-qid="' + p.id + '" data-status="alterar">Alterar</button>' +
          '</div>';
      }

      html += '</div>';
    }

    html +=
        '</div>' +
        '<div class="block-actions" style="margin-top: 16px;">' +
          '<button type="button" class="btn btn-primary" data-action="go-painel-medico">' +
            'Concluir Triagem e Abrir Painel do Médico →' +
          '</button>' +
        '</div>' +
      '</div>';

    html += '</div>';
    container.innerHTML = html;

    // Bind events
    var modoBtns = container.querySelectorAll('[data-action="set-modo"]');
    for (var m = 0; m < modoBtns.length; m++) {
      modoBtns[m].addEventListener("click", function () {
        global.AppState.setModoTriagem(this.getAttribute("data-modo"));
      });
    }

    var toggleBaseBtns = container.querySelectorAll('[data-action="toggle-base"]');
    for (var tb = 0; tb < toggleBaseBtns.length; tb++) {
      toggleBaseBtns[tb].addEventListener("click", function () {
        var key = this.getAttribute("data-key");
        var st = this.getAttribute("data-status");
        global.AppState.updateCurrentSpecialtyState(function (s, spec) {
          s.triagemAtual.statusBlocos[key] = st;
          if (st === "mantem") {
            if (key === "queixa") s.triagemAtual.queixaAtual = spec.triagemBaseAnterior.queixaAnterior;
            if (key === "medicamentos") s.triagemAtual.medicamentos = spec.triagemBaseAnterior.medicamentos.slice();
            if (key === "alergias") s.triagemAtual.alergias = spec.triagemBaseAnterior.alergias.slice();
            if (key === "condicoesCronicas") s.triagemAtual.condicoesCronicas = spec.triagemBaseAnterior.condicoesCronicas.slice();
          }
        });
      });
    }

    var baseInputs = container.querySelectorAll("[data-base-field]");
    for (var bi = 0; bi < baseInputs.length; bi++) {
      baseInputs[bi].addEventListener("input", function () {
        var key = this.getAttribute("data-base-field");
        var val = this.value;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          if (key === "queixa") s.triagemAtual.queixaAtual = val;
          else s.triagemAtual[key] = parseListText(val);
        }, { silent: true });
      });
    }

    var toggleQBtns = container.querySelectorAll('[data-action="toggle-q"]');
    for (var tq = 0; tq < toggleQBtns.length; tq++) {
      toggleQBtns[tq].addEventListener("click", function () {
        var qid = this.getAttribute("data-qid");
        var st = this.getAttribute("data-status");
        global.AppState.updateCurrentSpecialtyState(function (s, spec) {
          s.triagemAtual.statusPerguntas[qid] = st;
          if (st === "mantem") {
            for (var idx = 0; idx < spec.perguntasEspecificas.length; idx++) {
              if (spec.perguntasEspecificas[idx].id === qid) {
                s.triagemAtual.respostasEspecificas[qid] = spec.perguntasEspecificas[idx].respostaAnterior;
                break;
              }
            }
          }
        });
      });
    }

    var qInputs = container.querySelectorAll("[data-question-id]");
    for (var qi = 0; qi < qInputs.length; qi++) {
      var isTextLike = qInputs[qi].tagName === "TEXTAREA" || qInputs[qi].type === "text";
      var evName = isTextLike ? "input" : "change";
      (function (silentMode) {
        qInputs[qi].addEventListener(evName, function () {
          var qid = this.getAttribute("data-question-id");
          var val = this.value;
          global.AppState.updateCurrentSpecialtyState(function (s) {
            s.triagemAtual.respostasEspecificas[qid] = val;
          }, { silent: silentMode });
        });
      })(isTextLike);
    }

    var goBtn = container.querySelector('[data-action="go-painel-medico"]');
    if (goBtn) {
      goBtn.addEventListener("click", function () {
        ctx.showToast("Triagem atualizada! Abrindo Painel do Médico.");
        global.AppState.setActiveTab("painel-medico");
      });
    }
  }

  global.PreConsultaTab = {
    render: render
  };
})(window);
