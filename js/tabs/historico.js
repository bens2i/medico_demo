/* historico.js — Aba 4: Linha do tempo, Tabela Evolutiva de Exames, Gráfico Espelhado (3 modos), Edição Médica e Remarcação */
(function (global) {
  "use strict";

  var showImportPanel = false;
  var editingExams = false;
  var editingMetricIdx = -1;
  var showAddTimelineForm = false;
  var selectedIndicatorKey = null;
  var lastSpecialtyId = null;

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

  function buildPatientContext(sp, activePatient) {
    var idadeNum = parseInt(String((activePatient && activePatient.idade) || (sp.paciente && sp.paciente.idade) || ""), 10);
    var dataNascimento = (activePatient && activePatient.dataNascimento) || (sp.paciente && sp.paciente.dataNascimento) || "";
    var sexo = (activePatient && activePatient.sexo) || (sp.paciente && sp.paciente.sexo) || "M";
    return {
      specialtyId: sp.id,
      idade: isNaN(idadeNum) ? null : idadeNum,
      dataNascimento: dataNascimento,
      sexo: sexo
    };
  }

  function buildIndicatorsCatalog(sp, exames, metricas, patientCtx) {
    var items = [];
    var PE = global.PercentileEngine;

    for (var m = 0; m < metricas.length; m++) {
      var met = metricas[m];
      var mSeries = [];
      for (var s = 0; s < (met.serie || []).length; s++) {
        var pt = met.serie[s];
        var parsedM = PE ? PE.parseNumericValue(pt.valor) : { valid: !isNaN(Number(pt.valor)), primary: Number(pt.valor), secondary: null, isCompound: false };
        if (parsedM.valid) {
          mSeries.push({
            data: pt.data,
            valor: pt.valor,
            primary: parsedM.primary,
            secondary: parsedM.secondary,
            isCompound: parsedM.isCompound
          });
        }
      }
      if (mSeries.length > 0) {
        var mInd = {
          key: "metric:" + m,
          source: "metric",
          index: m,
          nome: met.nome,
          unidade: met.unidade || "",
          refMin: met.refMin,
          refMax: met.refMax,
          serie: mSeries
        };
        mInd.mode = PE ? PE.classifyChartMode(mInd, patientCtx) : "line_reference";
        items.push(mInd);
      }
    }

    for (var i = 0; i < (exames.biomarcadores || []).length; i++) {
      var bio = exames.biomarcadores[i];
      var eSeries = [];
      for (var c = 0; c < exames.datas.length; c++) {
        var val = bio.valores[c];
        var parsedE = PE ? PE.parseNumericValue(val) : { valid: !isNaN(Number(val)), primary: Number(val), secondary: null, isCompound: false };
        if (parsedE.valid) {
          eSeries.push({
            data: exames.datas[c],
            valor: val,
            primary: parsedE.primary,
            secondary: parsedE.secondary,
            isCompound: parsedE.isCompound
          });
        }
      }
      if (eSeries.length > 0) {
        var eInd = {
          key: "exam:" + bio.id,
          source: "exam",
          index: i,
          id: bio.id,
          nome: bio.nome,
          unidade: bio.unidade || "",
          refMin: bio.refMin,
          refMax: bio.refMax,
          serie: eSeries
        };
        eInd.mode = PE ? PE.classifyChartMode(eInd, patientCtx) : "line_reference";
        items.push(eInd);
      }
    }

    return items;
  }

  function resolveSelectedIndicator(catalog, sp) {
    if (!catalog || catalog.length === 0) return null;
    if (lastSpecialtyId !== sp.id) {
      lastSpecialtyId = sp.id;
      selectedIndicatorKey = null;
    }
    if (selectedIndicatorKey) {
      for (var i = 0; i < catalog.length; i++) {
        if (catalog[i].key === selectedIndicatorKey) return catalog[i];
      }
    }
    selectedIndicatorKey = catalog[0].key;
    return catalog[0];
  }

  function buildWhoPercentileSvg(indicator, patientCtx) {
    var PE = global.PercentileEngine;
    var W = 560;
    var H = 240;
    var padL = 48;
    var padR = 40;
    var padT = 22;
    var padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var ageYears = patientCtx.idade;
    if (ageYears === null && PE && patientCtx.dataNascimento) {
      var m = PE.calculateAgeMonths(patientCtx.dataNascimento);
      if (m !== null) ageYears = Math.max(0, Math.round(m / 12));
    }
    if (ageYears === null || isNaN(ageYears)) ageYears = 5;
    if (ageYears >= 19) ageYears = 18;

    var startAge = Math.max(0, Math.floor(ageYears) - 2);
    var endAge = Math.min(19, startAge + 5);
    if (endAge - startAge < 4) startAge = Math.max(0, endAge - 4);
    var ages = [];
    for (var a = startAge; a <= endAge; a++) ages.push(a);

    var curves = PE && PE.computeWhoCurvePoints
      ? PE.computeWhoCurvePoints(indicator.nome, patientCtx.sexo || "M", ages)
      : null;

    if (!curves) {
      return buildLineReferenceSvg(indicator);
    }

    var allVals = [].concat(curves.p3, curves.p97);
    var count = indicator.serie.length;
    var patientPts = [];
    for (var j = 0; j < count; j++) {
      var pt = indicator.serie[j];
      var agePos = ageYears - (count - 1 - j) * 0.5;
      if (agePos < ages[0]) agePos = ages[0];
      if (agePos > ages[ages.length - 1]) agePos = ages[ages.length - 1];
      patientPts.push({ age: agePos, data: pt.data, valor: pt.primary });
      allVals.push(pt.primary);
    }

    var minY = Math.floor(Math.min.apply(null, allVals) * 0.92);
    var maxY = Math.ceil(Math.max.apply(null, allVals) * 1.08);
    if (maxY <= minY) maxY = minY + 10;

    function xOf(age) {
      return padL + ((age - ages[0]) / (ages[ages.length - 1] - ages[0])) * plotW;
    }
    function yOf(val) {
      return padT + plotH - ((val - minY) / (maxY - minY)) * plotH;
    }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="mirror-chart-svg" role="img" aria-label="Curva OMS de ' + escapeHtml(indicator.nome) + '">';

    // Grid horizontal + eixo Y
    var steps = 4;
    for (var s = 0; s <= steps; s++) {
      var v = minY + ((maxY - minY) * s) / steps;
      var y = yOf(v);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--border-color)" stroke-width="1" />';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--text-muted)">' + (Math.round(v * 10) / 10) + '</text>';
    }

    // Eixo X (idades)
    for (var ai = 0; ai < ages.length; ai++) {
      var ax = xOf(ages[ai]);
      svg += '<text x="' + ax.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="var(--text-muted)">' + ages[ai] + 'a</text>';
    }

    // Curvas OMS P3, P15, P50, P85, P97
    var curveStyles = [
      { key: "p97", label: "P97", color: "#dc2626", dash: "4,3", width: 1.4 },
      { key: "p85", label: "P85", color: "#d97706", dash: "4,3", width: 1.3 },
      { key: "p50", label: "P50", color: "#16a34a", dash: "", width: 1.8 },
      { key: "p15", label: "P15", color: "#d97706", dash: "4,3", width: 1.3 },
      { key: "p3", label: "P3", color: "#dc2626", dash: "4,3", width: 1.4 }
    ];

    for (var c = 0; c < curveStyles.length; c++) {
      var st = curveStyles[c];
      var vals = curves[st.key];
      var pts = [];
      for (var i = 0; i < ages.length; i++) {
        pts.push(xOf(ages[i]).toFixed(1) + "," + yOf(vals[i]).toFixed(1));
      }
      svg += '<polyline fill="none" stroke="' + st.color + '" stroke-width="' + st.width + '"' +
        (st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') +
        ' points="' + pts.join(" ") + '" />';
      var lastY = yOf(vals[vals.length - 1]);
      svg += '<text x="' + (W - padR + 4) + '" y="' + (lastY + 3).toFixed(1) + '" font-size="9.5" font-weight="700" fill="' + st.color + '">' + st.label + '</text>';
    }

    // Trajetória do paciente
    var pPts = [];
    for (var p = 0; p < patientPts.length; p++) {
      pPts.push(xOf(patientPts[p].age).toFixed(1) + "," + yOf(patientPts[p].valor).toFixed(1));
    }
    svg += '<polyline fill="none" stroke="var(--primary)" stroke-width="2.8" points="' + pPts.join(" ") + '" />';
    for (var k = 0; k < patientPts.length; k++) {
      var pk = patientPts[k];
      var cx = xOf(pk.age);
      var cy = yOf(pk.valor);
      var pctInfo = PE ? PE.computePediatricWhoPercentile(indicator.nome, pk.valor, patientCtx.sexo || "M", pk.age * 12) : null;
      var ptLabel = (PE ? PE.formatNumberBR(pk.valor) : pk.valor) + (pctInfo ? (" (P" + pctInfo.percentile + ")") : "");
      svg += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.8" fill="var(--primary)" stroke="var(--bg-surface)" stroke-width="1.6">' +
        '<title>' + escapeHtml(pk.data + ": " + ptLabel) + '</title></circle>';
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (cy - 9).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-primary)">' + escapeHtml(ptLabel) + '</text>';
    }

    svg += '</svg>';
    return svg;
  }

  function buildLineReferenceSvg(indicator) {
    var PE = global.PercentileEngine;
    var W = 560;
    var H = 230;
    var padL = 48;
    var padR = 24;
    var padT = 24;
    var padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var serie = indicator.serie || [];
    var hasRef = typeof indicator.refMin === "number" && typeof indicator.refMax === "number" && !isNaN(indicator.refMin) && !isNaN(indicator.refMax);
    var hasCompound = false;
    var allVals = [];

    for (var i = 0; i < serie.length; i++) {
      allVals.push(serie[i].primary);
      if (serie[i].isCompound && serie[i].secondary !== null) {
        hasCompound = true;
        allVals.push(serie[i].secondary);
      }
    }
    if (hasRef) {
      allVals.push(indicator.refMin, indicator.refMax);
    }

    var rawMin = Math.min.apply(null, allVals);
    var rawMax = Math.max.apply(null, allVals);
    var span = rawMax - rawMin;
    if (span <= 0) span = Math.max(Math.abs(rawMax) * 0.2, 10);
    var minY = rawMin - span * 0.18;
    var maxY = rawMax + span * 0.18;
    if (rawMin >= 0 && minY < 0) minY = 0;

    function xOf(idx) {
      if (serie.length <= 1) return padL + plotW / 2;
      return padL + (idx / (serie.length - 1)) * plotW;
    }
    function yOf(val) {
      return padT + plotH - ((val - minY) / (maxY - minY)) * plotH;
    }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="mirror-chart-svg" role="img" aria-label="Evolução de ' + escapeHtml(indicator.nome) + '">';

    // Faixa de referência sombreada
    if (hasRef) {
      var refTop = yOf(indicator.refMax);
      var refBot = yOf(indicator.refMin);
      svg += '<rect x="' + padL + '" y="' + refTop.toFixed(1) + '" width="' + plotW + '" height="' + Math.max(2, refBot - refTop).toFixed(1) + '" fill="var(--ok-soft)" opacity="0.65" />';
      svg += '<line x1="' + padL + '" y1="' + refTop.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + refTop.toFixed(1) + '" stroke="var(--ok-color)" stroke-width="1" stroke-dasharray="4,3" />';
      svg += '<line x1="' + padL + '" y1="' + refBot.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + refBot.toFixed(1) + '" stroke="var(--ok-color)" stroke-width="1" stroke-dasharray="4,3" />';
    }

    // Grid horizontal + eixo Y
    var steps = 4;
    for (var s = 0; s <= steps; s++) {
      var v = minY + ((maxY - minY) * s) / steps;
      var y = yOf(v);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--border-color)" stroke-width="1" />';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--text-muted)">' + (Math.round(v * 10) / 10) + '</text>';
    }

    // Eixo X (datas)
    for (var xi = 0; xi < serie.length; xi++) {
      svg += '<text x="' + xOf(xi).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="var(--text-muted)">' + escapeHtml(serie[xi].data) + '</text>';
    }

    // Linha secundária (ex: Diastólica em "120/80")
    if (hasCompound) {
      var secPts = [];
      for (var sc = 0; sc < serie.length; sc++) {
        if (serie[sc].secondary !== null) {
          secPts.push(xOf(sc).toFixed(1) + "," + yOf(serie[sc].secondary).toFixed(1));
        }
      }
      if (secPts.length > 1) {
        svg += '<polyline fill="none" stroke="var(--change-accent)" stroke-width="2" stroke-dasharray="5,3" points="' + secPts.join(" ") + '" />';
      }
      for (var sk = 0; sk < serie.length; sk++) {
        if (serie[sk].secondary !== null) {
          svg += '<circle cx="' + xOf(sk).toFixed(1) + '" cy="' + yOf(serie[sk].secondary).toFixed(1) + '" r="3.8" fill="var(--change-accent)" stroke="var(--bg-surface)" stroke-width="1.4" />';
        }
      }
    }

    // Linha primária do paciente
    var pts = [];
    for (var p = 0; p < serie.length; p++) {
      pts.push(xOf(p).toFixed(1) + "," + yOf(serie[p].primary).toFixed(1));
    }
    if (pts.length > 1) {
      svg += '<polyline fill="none" stroke="var(--primary)" stroke-width="2.6" points="' + pts.join(" ") + '" />';
    }

    for (var k = 0; k < serie.length; k++) {
      var pk = serie[k];
      var cx = xOf(k);
      var cy = yOf(pk.primary);
      var fillCol = "var(--primary)";
      if (hasRef) {
        if (pk.primary > indicator.refMax) fillCol = "var(--risk-high)";
        else if (pk.primary < indicator.refMin) fillCol = "var(--risk-mod)";
        else fillCol = "var(--ok-color)";
      }
      var lbl = PE ? PE.formatNumberBR(pk.valor) : String(pk.valor);
      svg += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5" fill="' + fillCol + '" stroke="var(--bg-surface)" stroke-width="1.6">' +
        '<title>' + escapeHtml(pk.data + ": " + lbl + (indicator.unidade ? " " + indicator.unidade : "")) + '</title></circle>';
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (cy - 9).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-primary)">' + escapeHtml(lbl) + '</text>';
    }

    svg += '</svg>';
    return svg;
  }

  function buildBarsSvg(indicator) {
    var PE = global.PercentileEngine;
    var W = 560;
    var H = 225;
    var padL = 44;
    var padR = 20;
    var padT = 26;
    var padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var serie = indicator.serie || [];
    var vals = serie.map(function (pt) { return pt.primary; });
    var maxVal = Math.max.apply(null, vals.concat([1]));
    if (String(indicator.unidade || "").indexOf("0-10") !== -1 && maxVal < 10) {
      maxVal = 10;
    } else {
      maxVal = Math.ceil(maxVal * 1.15);
    }

    function yOf(val) {
      return padT + plotH - (Math.max(0, val) / maxVal) * plotH;
    }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="mirror-chart-svg" role="img" aria-label="Barras de evolução de ' + escapeHtml(indicator.nome) + '">';

    var steps = 4;
    for (var s = 0; s <= steps; s++) {
      var v = (maxVal * s) / steps;
      var y = yOf(v);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--border-color)" stroke-width="1" />';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--text-muted)">' + Math.round(v * 10) / 10 + '</text>';
    }

    var slotW = plotW / Math.max(serie.length, 1);
    var barW = Math.min(56, Math.max(22, slotW * 0.48));
    var baseY = padT + plotH;

    for (var i = 0; i < serie.length; i++) {
      var pt = serie[i];
      var centerX = padL + slotW * i + slotW / 2;
      var topY = yOf(pt.primary);
      var barH = Math.max(3, baseY - topY);
      var isLast = i === serie.length - 1;
      var fill = isLast ? "var(--primary)" : "var(--change-accent)";
      var lbl = PE ? PE.formatNumberBR(pt.valor) : String(pt.valor);
      svg += '<rect x="' + (centerX - barW / 2).toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + barH.toFixed(1) + '" rx="5" fill="' + fill + '" opacity="' + (isLast ? "1" : "0.72") + '">' +
        '<title>' + escapeHtml(pt.data + ": " + lbl + (indicator.unidade ? " " + indicator.unidade : "")) + '</title></rect>';
      svg += '<text x="' + centerX.toFixed(1) + '" y="' + (topY - 7).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-primary)">' + escapeHtml(lbl) + '</text>';
      svg += '<text x="' + centerX.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="var(--text-muted)">' + escapeHtml(pt.data) + '</text>';
    }

    svg += '</svg>';
    return svg;
  }

  function buildMirroredChartCard(selected, patientCtx) {
    if (!selected) return "";
    var PE = global.PercentileEngine;
    var delta = PE ? PE.computeDeltaSummary(selected.serie, selected.unidade) : { anteriorText: "—", atualText: "—", deltaText: "—" };
    var modeBadge = "Linha + Faixa de Referência";
    var chartSvg = "";
    var footerNote = "";

    if (selected.mode === "who_percentile") {
      modeBadge = "Curva OMS (P3–P97)";
      chartSvg = buildWhoPercentileSvg(selected, patientCtx);
      footerNote = "Curvas referenciais OMS (LMS por sexo e idade) aplicáveis à antropometria pediátrica (< 19 anos).";
    } else if (selected.mode === "bars") {
      modeBadge = "Barras de Evolução";
      chartSvg = buildBarsSvg(selected);
      footerNote = "Barras proporcionais para acompanhamento de frequência, episódios ou escalas clínicas.";
    } else {
      var hasRef = typeof selected.refMin === "number" && typeof selected.refMax === "number";
      modeBadge = hasRef ? "Linha + Faixa de Referência" : "Linha de Evolução";
      chartSvg = buildLineReferenceSvg(selected);
      footerNote = hasRef
        ? ("Faixa de referência destacada em verde: " + selected.refMin + " – " + selected.refMax + " " + selected.unidade + ".")
        : "Evolução longitudinal do indicador selecionado.";
    }

    return (
      '<div class="card stack mirror-chart-card" id="mirror-chart-card" data-chart-mode="' + escapeHtml(selected.mode) + '" data-selected-key="' + escapeHtml(selected.key) + '">' +
        '<div class="mirror-chart-header">' +
          '<div class="mirror-chart-title-group">' +
            '<div class="badges-row" style="margin-bottom:4px;">' +
              '<span class="badge badge-change">' + escapeHtml(modeBadge) + '</span>' +
              '<span class="badge badge-neutral">' + (selected.source === "exam" ? "Exame Laboratorial" : "Métrica Clínica") + '</span>' +
            '</div>' +
            '<h2 class="card-title">' + escapeHtml(selected.nome) + (selected.unidade ? ' (' + escapeHtml(selected.unidade) + ')' : '') + '</h2>' +
          '</div>' +
          '<div class="mirror-chart-summary" aria-label="Resumo da variação do indicador">' +
            '<div class="mirror-summary-item">' +
              '<span class="mirror-summary-label">Anterior → Atual</span>' +
              '<strong class="mirror-summary-val">' + escapeHtml(delta.anteriorText) + ' → ' + escapeHtml(delta.atualText) + '</strong>' +
            '</div>' +
            '<div class="mirror-summary-item">' +
              '<span class="mirror-summary-label">Variação</span>' +
              '<strong class="mirror-summary-val">' + escapeHtml(delta.deltaText) + '</strong>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mirror-chart-body">' + chartSvg + '</div>' +
        '<p class="percentile-legend" style="margin:0;">' + escapeHtml(footerNote) + ' Clique ou toque em qualquer linha das tabelas abaixo para espelhar outro indicador.</p>' +
      '</div>'
    );
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var exames = spState.exames;
    var historico = spState.historico || [];
    var metricas = spState.metricas || sp.metricasHistorico || [];
    var activePatient = (spState.triagemAtual && spState.triagemAtual.dadosCadastrais) ||
      global.AppState.getSelectedPatient(sp, spState) ||
      sp.paciente || {};
    var patientCtx = buildPatientContext(sp, activePatient);
    var PE = global.PercentileEngine;

    var catalog = buildIndicatorsCatalog(sp, exames, metricas, patientCtx);
    var selectedIndicator = resolveSelectedIndicator(catalog, sp);

    var html = '<div class="stack">';

    // 0. Gráfico Espelhado Dinâmico (3 Modos)
    html += buildMirroredChartCard(selectedIndicator, patientCtx);

    // 1. Tabela Evolutiva de Exames + Botões Editar / Importar Laudo Simulado
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Tabela Evolutiva de Resultados de Exames</h2>' +
            '<p class="card-subtitle">Selecione uma linha para atualizar o gráfico acima. Comparativo automático frente às faixas de referência e variação anterior.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-edit-exams">' +
              (editingExams ? 'Cancelar Edição' : 'Editar Valores') +
            '</button>' +
            '<button type="button" class="btn btn-primary" data-action="toggle-import">' +
              (exames.laudoImportado ? 'Novo Exame Já Importado' : 'Simular Importação de Novo Exame') +
            '</button>' +
          '</div>' +
        '</div>';

    // Painel de Conferência Rápida (quando aberto)
    if (showImportPanel && !exames.laudoImportado) {
      var laudo = exames.laudoSimulado;
      html +=
        '<div class="card card-change stack" id="import-review-panel">' +
          '<div>' +
            '<h3 class="card-title">Conferência Rápida do Laudo Simulado</h3>' +
            '<p class="card-subtitle">Laboratório: <strong>' + escapeHtml(laudo.laboratorio) + '</strong> • Data: <strong>' + escapeHtml(laudo.data) + '</strong> (você pode ajustar os valores antes de confirmar)</p>' +
          '</div>' +
          '<div class="grid-2">';

      for (var r = 0; r < laudo.resultados.length; r++) {
        var res = laudo.resultados[r];
        var bioName = res.biomarcadorId;
        var bioUnit = "";
        for (var b = 0; b < exames.biomarcadores.length; b++) {
          if (exames.biomarcadores[b].id === res.biomarcadorId) {
            bioName = exames.biomarcadores[b].nome;
            bioUnit = exames.biomarcadores[b].unidade;
            break;
          }
        }
        html +=
          '<div class="form-group">' +
            '<label class="form-label" for="imp-' + escapeHtml(res.biomarcadorId) + '">' + escapeHtml(bioName) + ' (' + escapeHtml(bioUnit) + ')</label>' +
            '<input type="number" step="any" class="form-control" id="imp-' + escapeHtml(res.biomarcadorId) + '" data-import-bio="' + escapeHtml(res.biomarcadorId) + '" value="' + escapeHtml(res.valor) + '">' +
          '</div>';
      }

      html +=
          '</div>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="confirm-import">Confirmar e Adicionar à Tabela</button>' +
            '<button type="button" class="btn btn-secondary" data-action="cancel-import">Cancelar</button>' +
          '</div>' +
        '</div>';
    }

    // Tabela Responsiva de Exames (sem percentil Pxx — apenas valor + unidade + status + variação)
    html += '<div class="table-responsive"><table class="exam-table"><thead><tr>' +
      '<th>Biomarcador (Ref.)</th>';
    for (var d = 0; d < exames.datas.length; d++) {
      html += '<th>' + escapeHtml(exames.datas[d]) + '</th>';
    }
    html += '</tr></thead><tbody>';

    for (var i = 0; i < exames.biomarcadores.length; i++) {
      var bio = exames.biomarcadores[i];
      var examKey = "exam:" + bio.id;
      var isSelectedExam = selectedIndicator && selectedIndicator.key === examKey;
      html +=
        '<tr class="selectable-row' + (isSelectedExam ? ' is-selected-row' : '') + '" ' +
          'data-select-indicator="' + escapeHtml(examKey) + '" tabindex="0" role="button" aria-pressed="' + (isSelectedExam ? 'true' : 'false') + '">' +
          '<td><strong>' + escapeHtml(bio.nome) + '</strong><br>' +
            '<small style="color:var(--text-muted);">' + bio.refMin + ' – ' + bio.refMax + ' ' + escapeHtml(bio.unidade) + '</small>' +
          '</td>';

      for (var c = 0; c < exames.datas.length; c++) {
        var val = bio.valores[c];
        if (editingExams) {
          html +=
            '<td>' +
              '<input type="number" step="any" class="form-control" style="min-width:88px;padding:6px 8px;" ' +
                'data-edit-exam-bio="' + i + '" data-edit-exam-col="' + c + '" value="' + escapeHtml(val) + '">' +
            '</td>';
        } else {
          var prevVal = c > 0 ? bio.valores[c - 1] : undefined;
          var ev = global.ClinicalEngine.evaluateExamValue(val, bio.refMin, bio.refMax, prevVal);
          var badgeClass = ev.status === "alto" ? "badge-risk-high" : (ev.status === "baixo" ? "badge-risk-mod" : "badge-ok");
          var valFormatted = (PE ? PE.formatNumberBR(val) : String(val)) + (bio.unidade ? (" " + bio.unidade) : "");
          html +=
            '<td>' +
              '<span class="exam-cell-val">' + escapeHtml(valFormatted) + '</span> ' +
              '<span class="badge ' + badgeClass + '">' + ev.statusLabel + '</span>' +
              (ev.trend ? '<span class="exam-trend" title="Variação em relação ao exame anterior">' + ev.trend + '</span>' : '') +
            '</td>';
        }
      }
      html += '</tr>';
    }

    html += '</tbody></table></div>';

    if (editingExams) {
      html +=
        '<div class="block-actions">' +
          '<button type="button" class="btn btn-primary" data-action="save-edit-exams">Salvar Valores da Tabela</button>' +
        '</div>';
    }

    // Nota Técnica Obrigatória sobre Agente de IA
    html +=
      '<div class="callout-info" role="note">' +
        '<strong>Nota sobre leitura automática de exames (Implementação Real vs. Demo):</strong>' +
        'Nesta demonstração estática, a importação de exames é simulada localmente. Em um consultório real, a forma mais confiável de ler diferentes tipos de exames é adicionar um agente de IA (com conferência rápida da equipe antes de salvar). A extração puramente programática (sem IA) enfrenta limitações práticas importantes: cada laboratório utiliza um layout diferente de PDF, pacientes frequentemente enviam fotos tiradas pelo celular ou arquivos escaneados sem texto selecionável, e exames de imagem/laudos descritivos não seguem um padrão fixo de tabela. O agente de IA resolve essa variedade estruturando os resultados automaticamente no histórico do paciente.' +
      '</div>';

    html += '</div>';

    // 2. Indicadores de Evolução Clínica (Tabela/Cards clicáveis + Editáveis pelo Médico)
    var anyWhoMetricShown = false;
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Indicadores de Evolução Clínica</h2>' +
            '<p class="card-subtitle">Selecione um indicador para visualizar no gráfico acima ou registre novas medições em consulta.</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">';

    for (var m = 0; m < metricas.length; m++) {
      var met = metricas[m];
      var metricKey = "metric:" + m;
      var isSelectedMetric = selectedIndicator && selectedIndicator.key === metricKey;
      var isEditingThis = editingMetricIdx === m;
      var showWhoPct = PE ? PE.shouldShowWhoPercentile(met.nome, patientCtx) : false;
      if (showWhoPct) anyWhoMetricShown = true;
      var mDelta = PE ? PE.computeDeltaSummary(met.serie, met.unidade) : null;

      html +=
        '<div class="metric-card stack selectable-row' + (isSelectedMetric ? ' is-selected-row' : '') + '" ' +
          'data-select-indicator="' + escapeHtml(metricKey) + '" tabindex="0" role="button" aria-pressed="' + (isSelectedMetric ? 'true' : 'false') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<div>' +
              '<strong>' + escapeHtml(met.nome) + ' (' + escapeHtml(met.unidade) + ')</strong>' +
              (mDelta && mDelta.hasData ? '<div style="font-size:0.78rem;color:var(--text-muted);">' + escapeHtml(mDelta.anteriorText + ' → ' + mDelta.atualText + ' (' + mDelta.deltaText + ')') + '</div>' : '') +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-edit-metric" data-metric-idx="' + m + '">' +
              (isEditingThis ? 'Fechar' : '+ Atualizar / Editar') +
            '</button>' +
          '</div>' +
          '<div class="metric-series">';

      for (var s = 0; s < met.serie.length; s++) {
        var pt = met.serie[s];
        var mFormatted;
        if (showWhoPct && PE) {
          var mPct = PE.computeClinicalMetricPercentile(met.nome, pt.valor, {
            sexo: patientCtx.sexo || "M",
            dataNascimento: patientCtx.dataNascimento || "",
            refDate: pt.data
          });
          mFormatted = PE.formatValueWithPercentile(pt.valor, met.unidade, mPct ? mPct.percentile : null);
        } else {
          mFormatted = (PE ? PE.formatNumberBR(pt.valor) : String(pt.valor)) + (met.unidade ? (" " + met.unidade) : "");
        }
        html +=
          '<div class="metric-point">' +
            '<div style="font-size:0.75rem;color:var(--text-muted);">' + escapeHtml(pt.data) + '</div>' +
            '<div style="font-size:0.96rem;font-weight:700;">' + escapeHtml(mFormatted) + '</div>' +
          '</div>';
      }
      html += '</div>';

      if (isEditingThis) {
        html +=
          '<div class="stack" style="padding-top:8px;border-top:1px solid var(--border-color);">' +
            '<div style="font-size:0.84rem;font-weight:600;">Adicionar nova medição (' + escapeHtml(met.unidade) + '):</div>' +
            '<div class="grid-2">' +
              '<input type="text" class="form-control" id="new-metric-date-' + m + '" value="' + getTodayBR() + '" placeholder="DD/MM/AAAA" aria-label="Data da medição">' +
              '<input type="text" class="form-control" id="new-metric-val-' + m + '" placeholder="Novo valor (ex: 72.5 ou 120/80)" aria-label="Valor da medição">' +
            '</div>' +
            '<div class="block-actions" style="margin-top:0;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="add-metric-point" data-metric-idx="' + m + '">Salvar Nova Medição</button>' +
            '</div>' +
          '</div>';
      }
      html += '</div>';
    }
    html += '</div>';

    if (anyWhoMetricShown) {
      html +=
        '<p class="percentile-legend">' +
          'Percentis OMS (P1–P99) calculados deterministicamente via curvas LMS por sexo e idade — exibidos exclusivamente para antropometria em Pediatria ou pacientes &lt; 19 anos.' +
        '</p>';
    }

    html += '</div>';

    // 3. Linha do Tempo + Novo Registro + Fluxo de Remarcação
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Linha do Tempo do Paciente</h2>' +
            '<p class="card-subtitle">Consultas, retornos, exames importados e kits enviados.</p>' +
          '</div>' +
          '<div class="block-actions" style="margin-top:0;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-add-timeline">' +
              (showAddTimelineForm ? 'Cancelar Registro' : '+ Novo Registro') +
            '</button>' +
            '<button type="button" class="btn btn-change" data-action="preparar-retorno">Preparar Triagem de Retorno</button>' +
          '</div>' +
        '</div>';

    if (showAddTimelineForm) {
      html +=
        '<div class="card card-change stack" id="add-timeline-panel">' +
          '<h3 class="card-title">Adicionar Registro na Linha do Tempo</h3>' +
          '<div class="grid-2">' +
            '<div class="form-group">' +
              '<label class="form-label" for="tl-date">Data (DD/MM/AAAA)</label>' +
              '<input type="text" id="tl-date" class="form-control" value="' + getTodayBR() + '">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="tl-type">Tipo</label>' +
              '<select id="tl-type" class="form-select">' +
                '<option value="Consulta">Consulta</option>' +
                '<option value="Retorno" selected>Retorno</option>' +
                '<option value="Kit Enviado">Kit Enviado</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="tl-resumo">Resumo clínico do atendimento</label>' +
            '<textarea id="tl-resumo" class="form-textarea" placeholder="Ex: Peso aferido em consulta, ajuste de dose e solicitação de exames..."></textarea>' +
          '</div>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="save-timeline-entry">Adicionar à Linha do Tempo</button>' +
          '</div>' +
        '</div>';
    }

    html += '<div class="timeline">';
    for (var h = historico.length - 1; h >= 0; h--) {
      var evItem = historico[h];
      html +=
        '<div class="timeline-item">' +
          '<div class="badges-row">' +
            '<span class="badge badge-neutral">' + escapeHtml(evItem.data) + '</span>' +
            '<span class="badge badge-change">' + escapeHtml(evItem.tipo) + '</span>' +
          '</div>' +
          '<div><strong>' + escapeHtml(evItem.resumo) + '</strong></div>' +
          '<div class="badges-row" style="margin-top:6px;">';
      for (var dk = 0; dk < (evItem.destaques || []).length; dk++) {
        html += '<span class="badge badge-neutral">' + escapeHtml(evItem.destaques[dk]) + '</span>';
      }
      html += '</div></div>';
    }
    html += '</div></div>';

    html += '</div>';
    container.innerHTML = html;

    // Bind events — Seleção de Indicador (Tabela Exames e Métricas -> Gráfico)
    var selectableRows = container.querySelectorAll("[data-select-indicator]");
    for (var sr = 0; sr < selectableRows.length; sr++) {
      (function (el) {
        function activateSelection(evt) {
          if (evt && evt.target && evt.target.closest && evt.target.closest("button, input, select, textarea, a")) {
            return;
          }
          var key = el.getAttribute("data-select-indicator");
          if (key && key !== selectedIndicatorKey) {
            selectedIndicatorKey = key;
            render(container, ctx);
          }
        }
        el.addEventListener("click", activateSelection);
        el.addEventListener("keydown", function (evt) {
          if (evt.key === "Enter" || evt.key === " ") {
            if (evt.target && evt.target.closest && evt.target.closest("button, input, select, textarea")) return;
            evt.preventDefault();
            activateSelection(evt);
          }
        });
      })(selectableRows[sr]);
    }

    // Bind events — Editar Exames
    var editExamsBtn = container.querySelector('[data-action="toggle-edit-exams"]');
    if (editExamsBtn) {
      editExamsBtn.addEventListener("click", function () {
        editingExams = !editingExams;
        render(container, ctx);
      });
    }

    var saveExamsBtn = container.querySelector('[data-action="save-edit-exams"]');
    if (saveExamsBtn) {
      saveExamsBtn.addEventListener("click", function () {
        var examInputs = container.querySelectorAll("[data-edit-exam-bio]");
        var updates = [];
        for (var idx = 0; idx < examInputs.length; idx++) {
          updates.push({
            bioIdx: Number(examInputs[idx].getAttribute("data-edit-exam-bio")),
            colIdx: Number(examInputs[idx].getAttribute("data-edit-exam-col")),
            val: Number(examInputs[idx].value)
          });
        }
        editingExams = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          for (var u = 0; u < updates.length; u++) {
            var up = updates[u];
            if (!isNaN(up.val) && s.exames.biomarcadores[up.bioIdx]) {
              s.exames.biomarcadores[up.bioIdx].valores[up.colIdx] = up.val;
            }
          }
        });
        ctx.showToast("Valores de exames atualizados!");
      });
    }

    // Bind events — Importação Simulada
    var importBtn = container.querySelector('[data-action="toggle-import"]');
    if (importBtn) {
      importBtn.addEventListener("click", function () {
        if (exames.laudoImportado) {
          ctx.showToast("O laudo simulado já foi importado. Use 'Resetar Demo' para testar novamente.");
          return;
        }
        showImportPanel = !showImportPanel;
        render(container, ctx);
      });
    }

    var cancelImportBtn = container.querySelector('[data-action="cancel-import"]');
    if (cancelImportBtn) {
      cancelImportBtn.addEventListener("click", function () {
        showImportPanel = false;
        render(container, ctx);
      });
    }

    var confirmImportBtn = container.querySelector('[data-action="confirm-import"]');
    if (confirmImportBtn) {
      confirmImportBtn.addEventListener("click", function () {
        var inputs = container.querySelectorAll("[data-import-bio]");
        var valuesMap = {};
        for (var idx = 0; idx < inputs.length; idx++) {
          valuesMap[inputs[idx].getAttribute("data-import-bio")] = Number(inputs[idx].value);
        }
        showImportPanel = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          var laudoSim = s.exames.laudoSimulado;
          s.exames.datas.push(laudoSim.data);
          for (var j = 0; j < s.exames.biomarcadores.length; j++) {
            var bItem = s.exames.biomarcadores[j];
            var newVal = valuesMap[bItem.id];
            bItem.valores.push(!isNaN(newVal) ? newVal : bItem.valores[bItem.valores.length - 1]);
          }
          s.exames.laudoImportado = true;
          s.historico.push({
            data: laudoSim.data,
            tipo: "Retorno",
            resumo: "Novo exame importado (" + laudoSim.laboratorio + ") após conferência rápida.",
            destaques: ["Tabela evolutiva atualizada", "Conferência humana concluída"]
          });
        });
        ctx.showToast("Novo exame adicionado à tabela evolutiva e gráfico atualizado!");
      });
    }

    // Bind events — Métricas (Peso, Altura, PA, etc.)
    var metricBtns = container.querySelectorAll('[data-action="toggle-edit-metric"]');
    for (var mb = 0; mb < metricBtns.length; mb++) {
      metricBtns[mb].addEventListener("click", function (evt) {
        evt.stopPropagation();
        var idx = Number(this.getAttribute("data-metric-idx"));
        editingMetricIdx = editingMetricIdx === idx ? -1 : idx;
        render(container, ctx);
      });
    }

    var addMetricBtns = container.querySelectorAll('[data-action="add-metric-point"]');
    for (var am = 0; am < addMetricBtns.length; am++) {
      addMetricBtns[am].addEventListener("click", function (evt) {
        evt.stopPropagation();
        var idx = Number(this.getAttribute("data-metric-idx"));
        var dateEl = container.querySelector("#new-metric-date-" + idx);
        var valEl = container.querySelector("#new-metric-val-" + idx);
        var newDate = dateEl ? dateEl.value.trim() : getTodayBR();
        var newVal = valEl ? valEl.value.trim() : "";
        if (!newVal) {
          ctx.showToast("Informe o valor da medição antes de salvar.");
          return;
        }
        editingMetricIdx = -1;
        selectedIndicatorKey = "metric:" + idx;
        global.AppState.updateCurrentSpecialtyState(function (s, spec) {
          if (!s.metricas) {
            s.metricas = JSON.parse(JSON.stringify(spec.metricasHistorico || []));
          }
          if (s.metricas[idx]) {
            s.metricas[idx].serie.push({ data: newDate || getTodayBR(), valor: newVal });
          }
        });
        ctx.showToast("Nova medição registrada e gráfico atualizado!");
      });
    }

    // Bind events — Novo Registro na Linha do Tempo
    var toggleTlBtn = container.querySelector('[data-action="toggle-add-timeline"]');
    if (toggleTlBtn) {
      toggleTlBtn.addEventListener("click", function () {
        showAddTimelineForm = !showAddTimelineForm;
        render(container, ctx);
      });
    }

    var saveTlBtn = container.querySelector('[data-action="save-timeline-entry"]');
    if (saveTlBtn) {
      saveTlBtn.addEventListener("click", function () {
        var dVal = (container.querySelector("#tl-date").value || "").trim() || getTodayBR();
        var tVal = container.querySelector("#tl-type").value || "Retorno";
        var rVal = (container.querySelector("#tl-resumo").value || "").trim();
        if (!rVal) {
          ctx.showToast("Escreva um resumo clínico antes de adicionar à linha do tempo.");
          return;
        }
        showAddTimelineForm = false;
        global.AppState.updateCurrentSpecialtyState(function (s) {
          s.historico.push({
            data: dVal,
            tipo: tVal,
            resumo: rVal,
            destaques: ["Registro manual do médico"]
          });
        });
        ctx.showToast("Registro adicionado à linha do tempo!");
      });
    }

    // Bind events — Preparar Triagem de Retorno (atualiza base e leva direto à Aba 1)
    var prepRetBtn = container.querySelector('[data-action="preparar-retorno"]');
    if (prepRetBtn) {
      prepRetBtn.addEventListener("click", function () {
        global.AppState.prepareReturnFromCurrentConsultation();
        ctx.showToast("Dados da consulta atual consolidados! Aba 1 pronta para gerar o link de retorno.");
      });
    }
  }

  global.HistoricoTab = {
    render: render
  };
})(window);
