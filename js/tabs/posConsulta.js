/* posConsulta.js — Aba 3: Pós-Consulta (Kits da especialidade + Criador de Novos Kits + Instruções editáveis + WhatsApp + Print) */
(function (global) {
  "use strict";

  var showNewKitForm = false;
  var editingKitId = null;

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

  function formatIsoToBR(iso) {
    if (!iso || iso.indexOf("-") === -1) return "";
    var parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function getAllKits(sp, spState) {
    var baseKits = Array.isArray(sp.kitsPosConsulta) ? sp.kitsPosConsulta : [];
    var customKits = (spState && Array.isArray(spState.customKits)) ? spState.customKits : [];
    return baseKits.concat(customKits);
  }

  function getActivePatientInfo(sp, spState) {
    var cad = (spState && spState.triagemAtual && spState.triagemAtual.dadosCadastrais) ||
      global.AppState.getSelectedPatient(sp, spState) ||
      sp.paciente || {};
    var nome = cad.nome || sp.paciente.nome;
    var idade = global.ClinicalEngine && global.ClinicalEngine.calculateAgeText
      ? global.ClinicalEngine.calculateAgeText(cad.dataNascimento, sp.paciente.idade)
      : sp.paciente.idade;
    return { nome: nome, idade: idade };
  }

  function buildWhatsAppMessage(sp, spState, posState) {
    var allKits = getAllKits(sp, spState);
    var pac = getActivePatientInfo(sp, spState);
    var selected = posState.kitsSelecionados || [];
    var lines = [];
    lines.push("Olá, " + pac.nome + "! 👋");
    lines.push("Seguem as orientações da sua consulta de *" + sp.nome + "* com *" + sp.medicoFicticio + "* (" + sp.clinicaFicticia + "):");
    lines.push("");

    for (var i = 0; i < allKits.length; i++) {
      var k = allKits[i];
      if (selected.indexOf(k.id) !== -1) {
        lines.push("*" + k.titulo + "*");
        lines.push(k.textoOrientacao);
        lines.push("");
      }
    }

    if (posState.observacoes && posState.observacoes.trim()) {
      lines.push("*Observações personalizadas:*");
      lines.push(posState.observacoes.trim());
      lines.push("");
    }

    if (posState.dataRetorno) {
      lines.push("📅 *Retorno sugerido:* " + formatIsoToBR(posState.dataRetorno));
    }

    lines.push("Qualquer dúvida, nossa equipe está à disposição.");
    return lines.join("\n");
  }

  function buildPrintHtml(sp, spState, posState) {
    var allKits = getAllKits(sp, spState);
    var pac = getActivePatientInfo(sp, spState);
    var selected = posState.kitsSelecionados || [];
    var sections = "";
    for (var i = 0; i < allKits.length; i++) {
      var k = allKits[i];
      if (selected.indexOf(k.id) !== -1) {
        sections +=
          '<div class="print-section">' +
            '<h2>' + escapeHtml(k.titulo) + '</h2>' +
            '<p>' + escapeHtml(k.textoOrientacao) + '</p>' +
          '</div>';
      }
    }

    if (posState.observacoes && posState.observacoes.trim()) {
      sections +=
        '<div class="print-section">' +
          '<h2>Observações Personalizadas</h2>' +
          '<p>' + escapeHtml(posState.observacoes.trim()).replace(/\n/g, "<br>") + '</p>' +
        '</div>';
    }

    if (posState.dataRetorno) {
      sections +=
        '<div class="print-section">' +
          '<h2>Previsão de Retorno</h2>' +
          '<p>' + escapeHtml(formatIsoToBR(posState.dataRetorno)) + '</p>' +
        '</div>';
    }

    return (
      '<div class="print-doc-header">' +
        '<h1>' + escapeHtml(sp.clinicaFicticia) + '</h1>' +
        '<p><strong>' + escapeHtml(sp.medicoFicticio) + '</strong> — ' + escapeHtml(sp.crmFicticio) + ' • ' + escapeHtml(sp.nome) + '</p>' +
        '<p>Paciente: <strong>' + escapeHtml(pac.nome) + '</strong> (' + escapeHtml(pac.idade) + ') • Data: ' + getTodayBR() + '</p>' +
      '</div>' +
      sections +
      '<div class="print-footer">' +
        'Documento gerado para orientação pós-consulta (Demonstração Comercial).' +
      '</div>'
    );
  }

  function renderKitForm(prefix, kitData, submitLabel) {
    var titleVal = kitData ? kitData.titulo : "";
    var textVal = kitData ? kitData.textoOrientacao : "";
    return (
      '<div class="card card-change stack" style="margin-top:4px;">' +
        '<div class="form-group">' +
          '<label class="form-label" for="' + prefix + '-titulo">Título do Kit de Orientação</label>' +
          '<input type="text" id="' + prefix + '-titulo" class="form-control" value="' + escapeHtml(titleVal) + '" placeholder="Ex: Cuidados com Hidratação e Febre">' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="' + prefix + '-texto">Texto padrão da orientação</label>' +
          '<textarea id="' + prefix + '-texto" class="form-textarea" placeholder="Digite o texto completo que será enviado ao paciente...">' + escapeHtml(textVal) + '</textarea>' +
        '</div>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="' + prefix + '-save">' + escapeHtml(submitLabel) + '</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="' + prefix + '-cancel">Cancelar</button>' +
        '</div>' +
      '</div>'
    );
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var pos = spState.posConsulta;
    var allKits = getAllKits(sp, spState);
    var pac = getActivePatientInfo(sp, spState);
    var waText = (pos.textoEditado !== null && pos.textoEditado !== undefined)
      ? pos.textoEditado
      : buildWhatsAppMessage(sp, spState, pos);

    var html = '<div class="grid-2">';

    // Coluna 1: Seleção de Blocos + Criador de Novos Kits
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Kit de Orientações Pós-Consulta</h2>' +
            '<p class="card-subtitle">Selecione os blocos padronizados de ' + escapeHtml(sp.nome) + ' ou crie seus próprios kits.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="toggle-new-kit">' +
              (showNewKitForm ? 'Fechar' : '+ Novo Kit de Orientação') +
            '</button>' +
          '</div>' +
        '</div>';

    if (showNewKitForm) {
      html += renderKitForm("newkit", null, "Salvar Novo Kit");
    }

    html += '<div class="stack">';

    for (var i = 0; i < allKits.length; i++) {
      var k = allKits[i];
      var checked = (pos.kitsSelecionados || []).indexOf(k.id) !== -1;

      if (k.isCustom && editingKitId === k.id) {
        html += renderKitForm("editkit", k, "Salvar Alterações");
      } else {
        html +=
          '<div class="metric-card stack" style="padding:10px 12px;">' +
            '<label class="checkbox-option" style="border:none;padding:0;background:transparent;min-height:44px;">' +
              '<input type="checkbox" data-kit-id="' + escapeHtml(k.id) + '"' + (checked ? ' checked' : '') + '>' +
              '<span>' +
                '<strong>' + escapeHtml(k.titulo) + '</strong>' +
                (k.isCustom ? ' <span class="badge badge-change" style="margin-left:4px;">Personalizado</span>' : '') +
                '<br><small style="color:var(--text-secondary);">' + escapeHtml(k.textoOrientacao) + '</small>' +
              '</span>' +
            '</label>';

        if (k.isCustom) {
          html +=
            '<div class="block-actions" style="margin-top:0;">' +
              '<button type="button" class="btn btn-secondary btn-sm" data-action="edit-custom-kit" data-kit-id="' + escapeHtml(k.id) + '">Editar</button>' +
              '<button type="button" class="btn btn-outline-danger btn-sm" data-action="delete-custom-kit" data-kit-id="' + escapeHtml(k.id) + '">Excluir</button>' +
            '</div>';
        }
        html += '</div>';
      }
    }

    html +=
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="pos-obs">Observações personalizadas do médico</label>' +
          '<textarea id="pos-obs" class="form-textarea" placeholder="Ex: Trazer exames na próxima consulta, ajustar horário da medicação...">' + escapeHtml(pos.observacoes) + '</textarea>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="pos-retorno">Data sugerida de retorno</label>' +
          '<input type="date" id="pos-retorno" class="form-control" value="' + escapeHtml(pos.dataRetorno) + '">' +
        '</div>' +
      '</div>';

    // Coluna 2: Instruções Editáveis + Ações
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Instruções</h2>' +
            '<p class="card-subtitle">Edite livremente o texto abaixo antes de copiar para o WhatsApp ou imprimir em A4.</p>' +
          '</div>' +
        '</div>' +
        '<textarea class="form-textarea preview-box" id="whatsapp-preview" rows="14" aria-label="Instruções pós-consulta editáveis">' + escapeHtml(waText) + '</textarea>' +
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="copy-whatsapp">Copiar</button>' +
          '<button type="button" class="btn btn-secondary" data-action="print-kit">Imprimir / PDF Limpo</button>' +
          '<button type="button" class="btn btn-change" data-action="register-history">Registrar no Histórico</button>' +
        '</div>' +
      '</div>';

    html += '</div>';
    container.innerHTML = html;

    // Bind events — Criar / Editar / Excluir Kits Personalizados
    var toggleNewBtn = container.querySelector('[data-action="toggle-new-kit"]');
    if (toggleNewBtn) {
      toggleNewBtn.addEventListener("click", function () {
        showNewKitForm = !showNewKitForm;
        editingKitId = null;
        render(container, ctx);
      });
    }

    var newKitSave = container.querySelector('[data-action="newkit-save"]');
    if (newKitSave) {
      newKitSave.addEventListener("click", function () {
        var t = (container.querySelector("#newkit-titulo").value || "").trim();
        var tx = (container.querySelector("#newkit-texto").value || "").trim();
        if (!t || !tx) {
          ctx.showToast("Preencha o título e o texto da orientação.");
          return;
        }
        showNewKitForm = false;
        global.AppState.addCustomKit(t, tx);
        ctx.showToast("Novo kit de orientação criado e selecionado!");
      });
    }

    var newKitCancel = container.querySelector('[data-action="newkit-cancel"]');
    if (newKitCancel) {
      newKitCancel.addEventListener("click", function () {
        showNewKitForm = false;
        render(container, ctx);
      });
    }

    var editKitBtns = container.querySelectorAll('[data-action="edit-custom-kit"]');
    for (var ek = 0; ek < editKitBtns.length; ek++) {
      editKitBtns[ek].addEventListener("click", function () {
        editingKitId = this.getAttribute("data-kit-id");
        showNewKitForm = false;
        render(container, ctx);
      });
    }

    var editKitSave = container.querySelector('[data-action="editkit-save"]');
    if (editKitSave) {
      editKitSave.addEventListener("click", function () {
        var t = (container.querySelector("#editkit-titulo").value || "").trim();
        var tx = (container.querySelector("#editkit-texto").value || "").trim();
        if (!t || !tx) {
          ctx.showToast("Preencha o título e o texto da orientação.");
          return;
        }
        var targetId = editingKitId;
        editingKitId = null;
        global.AppState.updateCustomKit(targetId, t, tx);
        ctx.showToast("Kit personalizado atualizado!");
      });
    }

    var editKitCancel = container.querySelector('[data-action="editkit-cancel"]');
    if (editKitCancel) {
      editKitCancel.addEventListener("click", function () {
        editingKitId = null;
        render(container, ctx);
      });
    }

    var delKitBtns = container.querySelectorAll('[data-action="delete-custom-kit"]');
    for (var dk = 0; dk < delKitBtns.length; dk++) {
      delKitBtns[dk].addEventListener("click", function () {
        var targetId = this.getAttribute("data-kit-id");
        editingKitId = null;
        global.AppState.deleteCustomKit(targetId);
        ctx.showToast("Kit personalizado excluído.");
      });
    }

    // Bind events — Seleção de Kits
    var kitChecks = container.querySelectorAll('input[type="checkbox"][data-kit-id]');
    for (var c = 0; c < kitChecks.length; c++) {
      kitChecks[c].addEventListener("change", function () {
        var id = this.getAttribute("data-kit-id");
        var isChecked = this.checked;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          var list = s.posConsulta.kitsSelecionados || [];
          var idx = list.indexOf(id);
          if (isChecked && idx === -1) list.push(id);
          if (!isChecked && idx !== -1) list.splice(idx, 1);
          s.posConsulta.kitsSelecionados = list;
          s.posConsulta.textoEditado = null;
        });
      });
    }

    var obsEl = container.querySelector("#pos-obs");
    if (obsEl) {
      obsEl.addEventListener("input", function () {
        var val = this.value;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.posConsulta.observacoes = val;
          s.posConsulta.textoEditado = null;
        }, { silent: true });
        var prevEl = container.querySelector("#whatsapp-preview");
        if (prevEl) {
          prevEl.value = buildWhatsAppMessage(sp, spState, spState.posConsulta);
        }
      });
    }

    var retEl = container.querySelector("#pos-retorno");
    if (retEl) {
      retEl.addEventListener("change", function () {
        var val = this.value;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.posConsulta.dataRetorno = val;
          s.posConsulta.textoEditado = null;
        });
      });
    }

    var instructionsEl = container.querySelector("#whatsapp-preview");
    if (instructionsEl) {
      instructionsEl.addEventListener("input", function () {
        var val = this.value;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.posConsulta.textoEditado = val;
        }, { silent: true });
      });
    }

    var copyBtn = container.querySelector('[data-action="copy-whatsapp"]');
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var textToCopy = instructionsEl ? instructionsEl.value : waText;
        ctx.copyText(textToCopy, "Instruções copiadas!");
      });
    }

    var printBtn = container.querySelector('[data-action="print-kit"]');
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        var printArea = document.getElementById("print-area");
        if (printArea) {
          if (pos.textoEditado && pos.textoEditado.trim()) {
            printArea.innerHTML =
              '<div class="print-doc-header">' +
                '<h1>' + escapeHtml(sp.clinicaFicticia) + '</h1>' +
                '<p><strong>' + escapeHtml(sp.medicoFicticio) + '</strong> — ' + escapeHtml(sp.crmFicticio) + ' • ' + escapeHtml(sp.nome) + '</p>' +
                '<p>Paciente: <strong>' + escapeHtml(pac.nome) + '</strong> (' + escapeHtml(pac.idade) + ') • Data: ' + getTodayBR() + '</p>' +
              '</div>' +
              '<div class="print-section"><p>' + escapeHtml(pos.textoEditado).replace(/\n/g, "<br>") + '</p></div>' +
              '<div class="print-footer">Documento gerado para orientação pós-consulta (Demonstração Comercial).</div>';
          } else {
            printArea.innerHTML = buildPrintHtml(sp, spState, pos);
          }
        }
        window.print();
      });
    }

    var regBtn = container.querySelector('[data-action="register-history"]');
    if (regBtn) {
      regBtn.addEventListener("click", function () {
        var selectedTitles = [];
        for (var k = 0; k < allKits.length; k++) {
          if ((pos.kitsSelecionados || []).indexOf(allKits[k].id) !== -1) {
            selectedTitles.push(allKits[k].titulo);
          }
        }
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.historico.push({
            data: getTodayBR(),
            tipo: "Kit Enviado",
            resumo: "Kit pós-consulta enviado ao paciente (" + (selectedTitles.length || 1) + " bloco(s)).",
            destaques: selectedTitles.length > 0 ? selectedTitles : ["Orientações personalizadas"]
          });
        });
        ctx.showToast("Envio do kit registrado na linha do tempo (Aba 4)!");
      });
    }
  }

  global.PosConsultaTab = {
    render: render
  };
})(window);
