/* combobox.js — Componente pesquisável de especialidades (teclado, mouse e toque mobile) */
(function (global) {
  "use strict";

  function normalizeSearch(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function mount(containerEl, options) {
    if (!containerEl) return null;
    var items = (options && options.items) || [];
    var onSelect = (options && options.onSelect) || function () {};
    var selectedId = (options && options.selectedId) || (items[0] ? items[0].id : "");
    var labelText = (options && options.label) || "Especialidade médica";
    var placeholderText = (options && options.placeholder) || "Buscar especialidade (ex: Cardiologia, Anestesiologia)...";
    var inputId = (options && options.inputId) || "specialty-search-input";
    var listboxId = (options && options.listboxId) || "specialty-listbox";
    var emptyText = (options && options.emptyText) || "Nenhum item encontrado.";
    var getName = (options && options.getName) || function (item) { return item.nome || ""; };
    var getSub = (options && options.getSub) || function (item) { return item.medicoFicticio || ""; };
    var getSearchText = (options && options.getSearchText) || function (item) {
      return (getName(item) + " " + (item.id || "") + " " + getSub(item));
    };

    var isOpen = false;
    var highlightedIndex = -1;
    var filtered = items.slice();

    containerEl.innerHTML =
      '<div class="combobox" data-open="false">' +
        '<label class="combobox-label" for="' + inputId + '"></label>' +
        '<div class="combobox-input-group">' +
          '<input type="text" id="' + inputId + '" class="combobox-input" ' +
            'role="combobox" aria-autocomplete="list" aria-expanded="false" ' +
            'aria-controls="' + listboxId + '" autocomplete="off">' +
          '<button type="button" class="combobox-toggle" aria-label="Abrir lista" tabindex="-1">▾</button>' +
        '</div>' +
        '<ul id="' + listboxId + '" class="combobox-list" role="listbox" hidden></ul>' +
      '</div>';

    var rootEl = containerEl.querySelector(".combobox");
    var labelEl = containerEl.querySelector(".combobox-label");
    var inputEl = containerEl.querySelector("#" + inputId);
    var toggleBtn = containerEl.querySelector(".combobox-toggle");
    var listEl = containerEl.querySelector("#" + listboxId);
    if (labelEl) labelEl.textContent = labelText;
    if (inputEl) inputEl.setAttribute("placeholder", placeholderText);

    function findById(id) {
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === id) return items[i];
      }
      return null;
    }

    function syncInputWithSelected() {
      var current = findById(selectedId);
      if (current) {
        inputEl.value = getName(current);
      }
    }

    function renderList() {
      listEl.innerHTML = "";
      if (filtered.length === 0) {
        var emptyLi = document.createElement("li");
        emptyLi.className = "combobox-empty";
        emptyLi.textContent = emptyText;
        listEl.appendChild(emptyLi);
        return;
      }

      for (var i = 0; i < filtered.length; i++) {
        var item = filtered[i];
        var li = document.createElement("li");
        li.className = "combobox-option";
        li.setAttribute("role", "option");
        li.setAttribute("data-id", item.id);
        li.setAttribute("aria-selected", item.id === selectedId ? "true" : "false");
        if (item.id === selectedId) li.classList.add("is-selected");
        if (i === highlightedIndex) li.classList.add("is-highlighted");

        li.innerHTML =
          '<span class="combobox-option-name"></span>' +
          '<span class="combobox-option-sub"></span>';
        li.querySelector(".combobox-option-name").textContent = getName(item);
        li.querySelector(".combobox-option-sub").textContent = getSub(item);

        (function (selectedObj) {
          li.addEventListener("mousedown", function (e) {
            e.preventDefault();
            selectItem(selectedObj.id);
          });
        })(item);

        listEl.appendChild(li);
      }
    }

    function openList() {
      isOpen = true;
      rootEl.setAttribute("data-open", "true");
      inputEl.setAttribute("aria-expanded", "true");
      listEl.hidden = false;
      renderList();
    }

    function closeList(restoreText) {
      isOpen = false;
      highlightedIndex = -1;
      rootEl.setAttribute("data-open", "false");
      inputEl.setAttribute("aria-expanded", "false");
      listEl.hidden = true;
      if (restoreText) {
        syncInputWithSelected();
      }
    }

    function selectItem(id) {
      selectedId = id;
      syncInputWithSelected();
      closeList(false);
      onSelect(id);
    }

    function filterItems(query) {
      var q = normalizeSearch(query);
      if (!q) {
        filtered = items.slice();
      } else {
        filtered = items.filter(function (item) {
          return normalizeSearch(getSearchText(item)).indexOf(q) !== -1;
        });
      }
      highlightedIndex = filtered.length > 0 ? 0 : -1;
      renderList();
    }

    inputEl.addEventListener("focus", function () {
      filtered = items.slice();
      inputEl.select();
      openList();
    });

    inputEl.addEventListener("input", function () {
      if (!isOpen) openList();
      filterItems(inputEl.value);
    });

    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!isOpen) {
          filtered = items.slice();
          openList();
        }
        if (filtered.length > 0) {
          highlightedIndex = (highlightedIndex + 1) % filtered.length;
          renderList();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (isOpen && filtered.length > 0) {
          highlightedIndex = (highlightedIndex - 1 + filtered.length) % filtered.length;
          renderList();
        }
      } else if (e.key === "Enter") {
        if (isOpen && filtered.length > 0) {
          e.preventDefault();
          var pick = highlightedIndex >= 0 ? filtered[highlightedIndex] : filtered[0];
          if (pick) selectItem(pick.id);
        }
      } else if (e.key === "Escape") {
        closeList(true);
        inputEl.blur();
      }
    });

    inputEl.addEventListener("blur", function () {
      setTimeout(function () {
        if (isOpen) closeList(true);
      }, 150);
    });

    toggleBtn.addEventListener("mousedown", function (e) {
      e.preventDefault();
      if (isOpen) {
        closeList(true);
      } else {
        filtered = items.slice();
        inputEl.focus();
        openList();
      }
    });

    syncInputWithSelected();

    return {
      setSelected: function (id) {
        selectedId = id;
        syncInputWithSelected();
      }
    };
  }

  global.SpecialtyCombobox = {
    mount: mount
  };
  global.SearchCombobox = {
    mount: mount
  };
})(window);
