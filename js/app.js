/* app.js — Inicialização, troca de abas, toggle claro/escuro e orquestração de eventos */
(function (global) {
  "use strict";

  var comboboxInstance = null;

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

  function fallbackCopyText(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text, successMsg) {
    var msg = successMsg || "Texto copiado para a área de transferência!";
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        navigator.clipboard.writeText(text).then(
          function () {
            showToast(msg);
          },
          function () {
            if (fallbackCopyText(text)) showToast(msg);
            else showToast("Não foi possível copiar automaticamente. Selecione e copie o texto manualmente.");
          }
        );
        return;
      } catch (e) {
        // segue para fallback
      }
    }
    if (fallbackCopyText(text)) {
      showToast(msg);
    } else {
      showToast("Não foi possível copiar automaticamente. Selecione e copie o texto manualmente.");
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
    var btn = document.getElementById("btn-theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "Tema Claro" : "Tema Escuro";
    }
  }

  function renderAll(state) {
    var sp = global.AppState.getCurrentSpecialty();
    var spState = global.AppState.getCurrentSpecialtyState();
    if (!sp || !spState) return;

    applyTheme(state.theme);

    var clinicMeta = document.getElementById("clinic-meta");
    if (clinicMeta) {
      clinicMeta.textContent = sp.clinicaFicticia + " • " + sp.medicoFicticio + " (" + sp.crmFicticio + ")";
    }

    if (comboboxInstance) {
      comboboxInstance.setSelected(sp.id);
    }

    // Atualiza botões e painéis das abas
    var tabButtons = document.querySelectorAll(".tab-btn");
    for (var i = 0; i < tabButtons.length; i++) {
      var tabId = tabButtons[i].getAttribute("data-tab");
      var isActive = tabId === state.activeTab;
      tabButtons[i].classList.toggle("active", isActive);
      tabButtons[i].setAttribute("aria-selected", isActive ? "true" : "false");
    }

    var panels = {
      "pre-consulta": document.getElementById("panel-pre-consulta"),
      "painel-medico": document.getElementById("panel-painel-medico"),
      "pos-consulta": document.getElementById("panel-pos-consulta"),
      "historico": document.getElementById("panel-historico")
    };

    for (var key in panels) {
      if (Object.prototype.hasOwnProperty.call(panels, key) && panels[key]) {
        var active = key === state.activeTab;
        panels[key].classList.toggle("active", active);
        panels[key].hidden = !active;
      }
    }

    var ctx = {
      specialty: sp,
      specialtyState: spState,
      showToast: showToast,
      copyText: copyText
    };

    if (state.activeTab === "pre-consulta" && panels["pre-consulta"]) {
      global.ConfigTriagemTab.render(panels["pre-consulta"], ctx);
    } else if (state.activeTab === "painel-medico" && panels["painel-medico"]) {
      global.PainelMedicoTab.render(panels["painel-medico"], ctx);
    } else if (state.activeTab === "pos-consulta" && panels["pos-consulta"]) {
      global.PosConsultaTab.render(panels["pos-consulta"], ctx);
    } else if (state.activeTab === "historico" && panels["historico"]) {
      global.HistoricoTab.render(panels["historico"], ctx);
    }
  }

  function bootstrap() {
    var initialState = global.AppState.init();

    var comboboxContainer = document.getElementById("specialty-combobox");
    if (comboboxContainer && global.SpecialtyCombobox) {
      comboboxInstance = global.SpecialtyCombobox.mount(comboboxContainer, {
        items: global.AppState.getSpecialties(),
        selectedId: initialState.activeSpecialtyId,
        onSelect: function (id) {
          global.AppState.setActiveSpecialty(id);
          var sp = global.AppState.getCurrentSpecialty();
          if (sp) showToast("Especialidade alterada para " + sp.nome + ".");
        }
      });
    }

    var tabButtons = document.querySelectorAll(".tab-btn");
    for (var i = 0; i < tabButtons.length; i++) {
      tabButtons[i].addEventListener("click", function () {
        var tabId = this.getAttribute("data-tab");
        if (tabId) global.AppState.setActiveTab(tabId);
      });
    }

    var themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        global.AppState.toggleTheme();
      });
    }

    var resetBtn = document.getElementById("btn-reset-demo");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        global.AppState.resetDemo();
        showToast("Demonstração resetada para os dados iniciais!");
      });
    }

    global.AppState.subscribe(renderAll);
    renderAll(initialState);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }

  global.App = {
    showToast: showToast,
    copyText: copyText
  };
})(window);
