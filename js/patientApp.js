/* patientApp.js — Controlador exclusivo de paciente.html (leitura CSV -> formulário limpo -> exportar/compartilhar CSV) */
(function (global) {
  "use strict";

  var PREVIEW_STORAGE_KEY = "jornada_paciente_preview_csv";

  var currentPayload = null;
  var editStates = {}; // { [questionId]: "mantem" | "alterar" }
  var currentTheme = "light";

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
    }, 3200);
  }

  function getQueryParam(name) {
    try {
      var params = new URLSearchParams(global.location.search);
      return params.get(name);
    } catch (e) {
      return null;
    }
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
    editStates = {};
    var isRetorno = payload && payload.meta && payload.meta.modo === "retorno";
    var perguntas = (payload && payload.perguntas) || [];
    for (var i = 0; i < perguntas.length; i++) {
      var q = perguntas[i];
      var hasPrev = isRetorno && String(q.resposta_anterior || "").trim() !== "";
      editStates[q.id] = hasPrev ? "mantem" : "alterar";
    }
    render();
  }

  function loadDemoPayload(espId, modo) {
    var sp = getSpecialtyById(espId || "clinica_geral");
    if (!sp || !global.CsvCodec) return;
    var payload = global.CsvCodec.buildTriagemPayloadFromState(sp, null, modo === "retorno" ? "retorno" : "primeira_consulta");
    loadPayload(payload);
    showToast(
      modo === "retorno"
        ? "Exemplo de Retorno carregado (" + sp.nome + ")."
        : "Exemplo de 1ª Consulta carregado (" + sp.nome + ")."
    );
  }

  function loadCsvText(csvText) {
    try {
      var parsed = global.CsvCodec.parseTriagem(csvText);
      loadPayload(parsed);
      showToast("Formulário carregado com sucesso!");
    } catch (err) {
      showToast("Erro ao ler o arquivo CSV: " + (err && err.message ? err.message : "formato inválido."));
    }
  }

  function computeFinalPayloadForExport() {
    if (!currentPayload) return null;
    var isRetorno = currentPayload.meta.modo === "retorno";
    var perguntasOut = [];

    for (var i = 0; i < currentPayload.perguntas.length; i++) {
      var q = currentPayload.perguntas[i];
      var ant = String(q.resposta_anterior || "").trim();
      var atu = String(q.resposta_atual || "").trim();
      var statusDiff = "pendente";

      if (isRetorno) {
        if (!ant && atu) {
          statusDiff = "adicionado";
        } else if (ant && !atu) {
          statusDiff = "removido";
        } else if (ant.toLowerCase() !== atu.toLowerCase()) {
          statusDiff = "alterado";
        } else {
          statusDiff = "inalterado";
        }
      } else {
        statusDiff = atu ? "adicionado" : "pendente";
      }

      perguntasOut.push({
        id: q.id,
        secao: q.secao,
        pergunta: q.pergunta,
        tipo_campo: q.tipo_campo,
        opcoes: q.opcoes,
        resposta_anterior: q.resposta_anterior,
        resposta_atual: q.resposta_atual,
        status_diff: statusDiff,
        // Preserva metadados internos no CSV sem jamais exibi-los na interface do paciente
        regraRisco: q.regraRisco || null
      });
    }

    return {
      meta: currentPayload.meta,
      perguntas: perguntasOut
    };
  }

  function exportOrShareCsv() {
    var finalPayload = computeFinalPayloadForExport();
    if (!finalPayload) return;

    var csvContent = global.CsvCodec.serializeTriagem(finalPayload);
    var safeName = String(finalPayload.meta.paciente_nome || "paciente")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    var filename = "triagem_preenchida_" + (safeName || "paciente") + ".csv";

    try {
      if (typeof File === "function" && navigator.share && navigator.canShare) {
        var csvFile = new File([csvContent], filename, { type: "text/csv;charset=utf-8" });
        if (navigator.canShare({ files: [csvFile] })) {
          navigator.share({
            title: "Triagem Pré-Consulta Preenchida",
            text: "Segue o arquivo CSV preenchido da minha pré-consulta.",
            files: [csvFile]
          }).then(function () {
            showToast("Arquivo compartilhado com sucesso!");
          }).catch(function () {
            // Usuário cancelou ou navegador bloqueou share -> fallback download
            global.CsvCodec.downloadCsv(filename, csvContent);
            showToast("Arquivo CSV salvo! Envie este arquivo para a clínica pelo WhatsApp.");
          });
          return;
        }
      }
    } catch (e) {
      // Segue para fallback de download
    }

    global.CsvCodec.downloadCsv(filename, csvContent);
    showToast("Arquivo CSV salvo! Envie este arquivo para a clínica pelo WhatsApp.");
  }

  function renderUploadScreen(root) {
    var titleEl = document.getElementById("patient-clinic-title");
    var subEl = document.getElementById("patient-clinic-subtitle");
    if (titleEl) titleEl.textContent = "Pré-Consulta do Paciente";
    if (subEl) subEl.textContent = "Abra o arquivo .csv enviado pela clínica para preencher sua triagem.";

    root.innerHTML =
      '<div class="stack">' +
        '<div class="card stack">' +
          '<div class="card-header">' +
            '<div>' +
              '<h2 class="card-title">1. Abrir Arquivo de Triagem (.csv)</h2>' +
              '<p class="card-subtitle">Selecione o arquivo enviado pela recepção da clínica no seu celular ou computador.</p>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="patient-csv-input">Arquivo CSV da clínica</label>' +
            '<input type="file" id="patient-csv-input" class="form-control" accept=".csv,text/csv">' +
          '</div>' +
        '</div>' +
        '<div class="card stack">' +
          '<div class="card-header">' +
            '<div>' +
              '<h3 class="card-title">Está testando sem um arquivo CSV em mãos?</h3>' +
              '<p class="card-subtitle">Carregue um formulário de demonstração instantaneamente:</p>' +
            '</div>' +
          '</div>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="demo-retorno">Carregar Exemplo — Retorno</button>' +
            '<button type="button" class="btn btn-secondary" data-action="demo-primeira">Carregar Exemplo — 1ª Consulta</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var fileInput = root.querySelector("#patient-csv-input");
    if (fileInput) {
      fileInput.addEventListener("change", function () {
        var file = this.files && this.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          loadCsvText(ev.target.result);
        };
        reader.readAsText(file, "UTF-8");
      });
    }

    var btnRet = root.querySelector('[data-action="demo-retorno"]');
    if (btnRet) {
      btnRet.addEventListener("click", function () {
        loadDemoPayload("clinica_geral", "retorno");
      });
    }
    var btnPrim = root.querySelector('[data-action="demo-primeira"]');
    if (btnPrim) {
      btnPrim.addEventListener("click", function () {
        loadDemoPayload("clinica_geral", "primeira_consulta");
      });
    }
  }

  function renderQuestionField(q, isRetorno) {
    var hasPrev = isRetorno && String(q.resposta_anterior || "").trim() !== "";
    var st = editStates[q.id] || (hasPrev ? "mantem" : "alterar");
    var editing = !hasPrev || st === "alterar";
    var val = q.resposta_atual !== undefined ? q.resposta_atual : "";

    var html = '<div class="form-group">';
    html += '<label class="form-label" for="pq-' + escapeHtml(q.id) + '">' + escapeHtml(q.pergunta) + '</label>';

    if (hasPrev && !editing) {
      html +=
        '<div class="prev-value-box">' +
          '<strong>Registrado na última consulta:</strong><br>' +
          escapeHtml(val || q.resposta_anterior).replace(/\n/g, "<br>") +
        '</div>';
    } else if (q.tipo_campo === "select") {
      html += '<select id="pq-' + escapeHtml(q.id) + '" class="form-select" data-pq-id="' + escapeHtml(q.id) + '">';
      html += '<option value="">Selecione uma opção...</option>';
      for (var o = 0; o < q.opcoes.length; o++) {
        var opt = q.opcoes[o];
        html += '<option value="' + escapeHtml(opt) + '"' + (opt === val ? ' selected' : '') + '>' + escapeHtml(opt) + '</option>';
      }
      html += '</select>';
    } else if (q.tipo_campo === "radio") {
      html += '<div class="radio-group">';
      for (var r = 0; r < q.opcoes.length; r++) {
        var ropt = q.opcoes[r];
        html +=
          '<label class="radio-option">' +
            '<input type="radio" name="pq-' + escapeHtml(q.id) + '" value="' + escapeHtml(ropt) + '" data-pq-id="' + escapeHtml(q.id) + '"' + (ropt === val ? ' checked' : '') + '>' +
            '<span>' + escapeHtml(ropt) + '</span>' +
          '</label>';
      }
      html += '</div>';
    } else if (q.tipo_campo === "textarea" || q.tipo_campo === "list") {
      html +=
        '<textarea id="pq-' + escapeHtml(q.id) + '" class="form-textarea" data-pq-id="' + escapeHtml(q.id) + '" placeholder="Digite sua resposta...">' +
          escapeHtml(val) +
        '</textarea>';
    } else {
      html +=
        '<input type="text" id="pq-' + escapeHtml(q.id) + '" class="form-control" data-pq-id="' + escapeHtml(q.id) + '" value="' + escapeHtml(val) + '" placeholder="Digite sua resposta...">';
    }

    if (hasPrev) {
      html +=
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-sm ' + (st === "mantem" ? 'btn-primary' : 'btn-secondary') + '" ' +
            'data-action="toggle-pq" data-pq-id="' + escapeHtml(q.id) + '" data-status="mantem">Mantém igual</button>' +
          '<button type="button" class="btn btn-sm ' + (st === "alterar" ? 'btn-change' : 'btn-secondary') + '" ' +
            'data-action="toggle-pq" data-pq-id="' + escapeHtml(q.id) + '" data-status="alterar">Alterar</button>' +
        '</div>';
    }

    html += '</div>';
    return html;
  }

  function render() {
    var root = document.getElementById("patient-app-root");
    if (!root) return;

    if (!currentPayload) {
      renderUploadScreen(root);
      return;
    }

    var meta = currentPayload.meta || {};
    var isRetorno = meta.modo === "retorno";

    var titleEl = document.getElementById("patient-clinic-title");
    var subEl = document.getElementById("patient-clinic-subtitle");
    if (titleEl) titleEl.textContent = meta.clinica_nome || "Pré-Consulta do Paciente";
    if (subEl) {
      subEl.textContent =
        (meta.especialidade_nome || "Consulta") +
        (meta.medico_nome ? " • " + meta.medico_nome : "");
    }

    var baseQuestions = [];
    var specQuestions = [];
    for (var i = 0; i < currentPayload.perguntas.length; i++) {
      if (currentPayload.perguntas[i].secao === "base") {
        baseQuestions.push(currentPayload.perguntas[i]);
      } else {
        specQuestions.push(currentPayload.perguntas[i]);
      }
    }

    var html = '<div class="stack">';

    // Cabeçalho da triagem do paciente
    html +=
      '<div class="card">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Olá, ' + escapeHtml(meta.paciente_nome || "Paciente") + '!</h2>' +
            '<p class="card-subtitle">' +
              (isRetorno
                ? 'Modo <strong>Retorno / Atualização</strong> — confirme se seus dados continuam iguais ou clique em <strong>Alterar</strong> apenas no que mudou.'
                : 'Modo <strong>1ª Consulta</strong> — preencha os campos abaixo para agilizar seu atendimento.') +
            '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="load-another-csv">Trocar CSV</button>' +
        '</div>' +
      '</div>';

    // Seção 1: Dados Gerais
    if (baseQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">1. Dados Gerais de Saúde</h3>';
      for (var b = 0; b < baseQuestions.length; b++) {
        html += renderQuestionField(baseQuestions[b], isRetorno);
      }
      html += '</div>';
    }

    // Seção 2: Perguntas da Consulta
    if (specQuestions.length > 0) {
      html += '<div class="card stack"><h3 class="card-title">2. Perguntas da Consulta</h3>';
      for (var s = 0; s < specQuestions.length; s++) {
        html += renderQuestionField(specQuestions[s], isRetorno);
      }
      html += '</div>';
    }

    // Botão de envio/compartilhamento final
    html +=
      '<div class="card stack">' +
        '<h3 class="card-title">Finalizar e Devolver à Clínica</h3>' +
        '<p class="card-subtitle">Ao clicar abaixo, o arquivo <strong>.csv</strong> preenchido será compartilhado ou salvo no seu dispositivo para envio à recepção.</p>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="export-patient-csv">Enviar / Baixar CSV Preenchido</button>' +
        '</div>' +
      '</div>';

    html += '</div>';
    root.innerHTML = html;

    // Bind events
    var toggleBtns = root.querySelectorAll('[data-action="toggle-pq"]');
    for (var tb = 0; tb < toggleBtns.length; tb++) {
      toggleBtns[tb].addEventListener("click", function () {
        var qid = this.getAttribute("data-pq-id");
        var st = this.getAttribute("data-status");
        editStates[qid] = st;
        if (st === "mantem") {
          for (var idx = 0; idx < currentPayload.perguntas.length; idx++) {
            if (currentPayload.perguntas[idx].id === qid) {
              currentPayload.perguntas[idx].resposta_atual = currentPayload.perguntas[idx].resposta_anterior;
              break;
            }
          }
        }
        render();
      });
    }

    var inputs = root.querySelectorAll("[data-pq-id]");
    for (var k = 0; k < inputs.length; k++) {
      var el = inputs[k];
      if (el.tagName === "BUTTON") continue;
      var evName = (el.tagName === "TEXTAREA" || el.type === "text") ? "input" : "change";
      el.addEventListener(evName, function () {
        var qid = this.getAttribute("data-pq-id");
        var newVal = this.value;
        for (var idx = 0; idx < currentPayload.perguntas.length; idx++) {
          if (currentPayload.perguntas[idx].id === qid) {
            currentPayload.perguntas[idx].resposta_atual = newVal;
            break;
          }
        }
      });
    }

    var exportBtn = root.querySelector('[data-action="export-patient-csv"]');
    if (exportBtn) {
      exportBtn.addEventListener("click", exportOrShareCsv);
    }

    var changeCsvBtn = root.querySelector('[data-action="load-another-csv"]');
    if (changeCsvBtn) {
      changeCsvBtn.addEventListener("click", function () {
        currentPayload = null;
        render();
      });
    }
  }

  function bootstrap() {
    var themeBtn = document.getElementById("btn-patient-theme");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
      });
    }

    // Verifica se foi aberto pelo Painel do Médico em modo de simulação com CSV temporário
    if (getQueryParam("preview") === "1") {
      try {
        var previewCsv = global.localStorage.getItem(PREVIEW_STORAGE_KEY);
        if (previewCsv) {
          loadCsvText(previewCsv);
          return;
        }
      } catch (e) {
        // segue para demo ou upload
      }
    }

    if (getQueryParam("demo") === "1") {
      loadDemoPayload(getQueryParam("esp") || "clinica_geral", getQueryParam("modo") || "retorno");
      return;
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
