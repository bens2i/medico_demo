/* posConsulta.js — Aba 3: Pós-Consulta (Kits, WhatsApp, impressão e registro no histórico) */
(function (global) {
  "use strict";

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

  function buildWhatsAppMessage(sp, posState) {
    var selected = posState.kitsSelecionados || [];
    var lines = [];
    lines.push("Olá, " + sp.paciente.nome + "! 👋");
    lines.push("Seguem as orientações da sua consulta de *" + sp.nome + "* com *" + sp.medicoFicticio + "* (" + sp.clinicaFicticia + "):");
    lines.push("");

    for (var i = 0; i < sp.kitsPosConsulta.length; i++) {
      var k = sp.kitsPosConsulta[i];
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

  function buildPrintHtml(sp, posState) {
    var selected = posState.kitsSelecionados || [];
    var sections = "";
    for (var i = 0; i < sp.kitsPosConsulta.length; i++) {
      var k = sp.kitsPosConsulta[i];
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
        '<p>Paciente: <strong>' + escapeHtml(sp.paciente.nome) + '</strong> (' + escapeHtml(sp.paciente.idade) + ') • Data: ' + getTodayBR() + '</p>' +
      '</div>' +
      sections +
      '<div class="print-footer">' +
        'Documento gerado para orientação pós-consulta (Demonstração Comercial).' +
      '</div>'
    );
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var pos = spState.posConsulta;
    var waText = (pos.textoEditado !== null && pos.textoEditado !== undefined)
      ? pos.textoEditado
      : buildWhatsAppMessage(sp, pos);

    var html = '<div class="grid-2">';

    // Coluna 1: Seleção de Blocos
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Kit de Orientações Pós-Consulta</h2>' +
            '<p class="card-subtitle">Selecione os blocos padronizados de ' + escapeHtml(sp.nome) + '.</p>' +
          '</div>' +
        '</div>' +
        '<div class="stack">';

    for (var i = 0; i < sp.kitsPosConsulta.length; i++) {
      var k = sp.kitsPosConsulta[i];
      var checked = (pos.kitsSelecionados || []).indexOf(k.id) !== -1;
      html +=
        '<label class="checkbox-option">' +
          '<input type="checkbox" data-kit-id="' + escapeHtml(k.id) + '"' + (checked ? ' checked' : '') + '>' +
          '<span><strong>' + escapeHtml(k.titulo) + '</strong><br><small style="color:var(--text-secondary);">' + escapeHtml(k.textoOrientacao) + '</small></span>' +
        '</label>';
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
            '<p class="card-subtitle">Edite livremente o texto abaixo antes de copiar ou imprimir em A4.</p>' +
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

    // Bind events
    var kitChecks = container.querySelectorAll("[data-kit-id]");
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
          prevEl.value = buildWhatsAppMessage(sp, spState.posConsulta);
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
                '<p>Paciente: <strong>' + escapeHtml(sp.paciente.nome) + '</strong> (' + escapeHtml(sp.paciente.idade) + ') • Data: ' + getTodayBR() + '</p>' +
              '</div>' +
              '<div class="print-section"><p>' + escapeHtml(pos.textoEditado).replace(/\n/g, "<br>") + '</p></div>' +
              '<div class="print-footer">Documento gerado para orientação pós-consulta (Demonstração Comercial).</div>';
          } else {
            printArea.innerHTML = buildPrintHtml(sp, pos);
          }
        }
        window.print();
      });
    }

    var regBtn = container.querySelector('[data-action="register-history"]');
    if (regBtn) {
      regBtn.addEventListener("click", function () {
        var selectedTitles = [];
        for (var k = 0; k < sp.kitsPosConsulta.length; k++) {
          if ((pos.kitsSelecionados || []).indexOf(sp.kitsPosConsulta[k].id) !== -1) {
            selectedTitles.push(sp.kitsPosConsulta[k].titulo);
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
