/* historico.js — Aba 4: Linha do tempo, Tabela Evolutiva de Exames, Importação Simulada, Edição Médica e Remarcação */
(function (global) {
  "use strict";

  var showImportPanel = false;
  var showRemarcacaoCard = false;
  var editingExams = false;
  var editingMetricIdx = -1;
  var showAddTimelineForm = false;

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

  function buildReceptionWhatsApp(sp) {
    var link = "./paciente.html";
    try {
      var href = global.location.href;
      link = href.substring(0, href.lastIndexOf("/") + 1) + "paciente.html";
    } catch (e) {
      link = "./paciente.html";
    }
    return (
      "Olá, " + sp.paciente.nome + "! Tudo bem? 😊\n" +
      "Aqui é da recepção da *" + sp.clinicaFicticia + "*.\n" +
      "Seu retorno de *" + sp.nome + "* com *" + sp.medicoFicticio + "* está pré-agendado!\n\n" +
      "Estamos enviando em anexo o arquivo .csv da sua última consulta. Abra o link abaixo, carregue o arquivo e confirme se seus dados continuam iguais (leva menos de 1 minuto):\n" +
      "🔗 " + link
    );
  }

  function buildPercentileChartSvg(config) {
    var W = 520;
    var H = 230;
    var padL = 46;
    var padR = 38;
    var padT = 18;
    var padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var ages = config.ages;
    var minAge = ages[0];
    var maxAge = ages[ages.length - 1];
    var minY = config.minY;
    var maxY = config.maxY;

    function xOf(age) {
      return padL + ((age - minAge) / (maxAge - minAge)) * plotW;
    }
    function yOf(val) {
      return padT + plotH - ((val - minY) / (maxY - minY)) * plotH;
    }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;" role="img" aria-label="' + escapeHtml(config.title) + '">';

    // Grid horizontal + Y labels
    var steps = 4;
    for (var s = 0; s <= steps; s++) {
      var v = minY + ((maxY - minY) * s) / steps;
      var y = yOf(v);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--border-color)" stroke-width="1" />';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--text-muted)">' + Math.round(v) + '</text>';
    }

    // X labels (idades)
    for (var a = 0; a < ages.length; a++) {
      var ax = xOf(ages[a]);
      svg += '<text x="' + ax.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10" fill="var(--text-muted)">' + ages[a] + 'a</text>';
    }

    // Curvas de Percentis (P3, P15, P50, P85, P97)
    var curveStyles = [
      { key: "p97", label: "P97", color: "#dc2626", dash: "4,3", width: 1.4 },
      { key: "p85", label: "P85", color: "#d97706", dash: "4,3", width: 1.3 },
      { key: "p50", label: "P50", color: "#16a34a", dash: "", width: 1.8 },
      { key: "p15", label: "P15", color: "#d97706", dash: "4,3", width: 1.3 },
      { key: "p3", label: "P3", color: "#dc2626", dash: "4,3", width: 1.4 }
    ];

    for (var c = 0; c < curveStyles.length; c++) {
      var st = curveStyles[c];
      var vals = config.curves[st.key];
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

    // Trajetória do Paciente
    if (config.patientPoints && config.patientPoints.length > 0) {
      var pPts = [];
      for (var p = 0; p < config.patientPoints.length; p++) {
        var pt = config.patientPoints[p];
        var px = xOf(pt.age);
        var py = yOf(pt.valor);
        pPts.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      svg += '<polyline fill="none" stroke="var(--primary)" stroke-width="2.6" points="' + pPts.join(" ") + '" />';
      for (var k = 0; k < config.patientPoints.length; k++) {
        var pk = config.patientPoints[k];
        var cx = xOf(pk.age);
        var cy = yOf(pk.valor);
        svg += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5" fill="var(--primary)" stroke="var(--bg-surface)" stroke-width="1.5">' +
          '<title>' + escapeHtml(pk.data) + ': ' + escapeHtml(pk.valor) + ' ' + escapeHtml(config.unit) + '</title></circle>';
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (cy - 8).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-primary)">' + escapeHtml(pk.valor) + '</text>';
      }
    }

    svg += '</svg>';
    return svg;
  }

  function buildGrowthPercentileSection(sp, metricas) {
    var idadeNum = parseInt(String(sp.paciente.idade || "5"), 10);
    if (isNaN(idadeNum)) idadeNum = 5;
    var isPediatric = sp.id === "pediatria" || idadeNum <= 18;

    // Localiza séries de Peso e Estatura/Altura se existirem nas métricas atuais
    var pesoSerie = null;
    var estaturaSerie = null;
    for (var i = 0; i < metricas.length; i++) {
      var nm = String(metricas[i].nome || "").toLowerCase();
      if (nm.indexOf("peso") !== -1) pesoSerie = metricas[i].serie;
      if (nm.indexOf("estatura") !== -1 || nm.indexOf("altura") !== -1) estaturaSerie = metricas[i].serie;
    }

    // Curvas de referência OMS (2 a 7 anos para Pediatria; faixa de referência etária adulta para demais especialidades)
    var ages, pesoCurves, estCurves, pesoMinY, pesoMaxY, estMinY, estMaxY;
    if (isPediatric) {
      ages = [2, 3, 4, 5, 6, 7];
      pesoCurves = {
        p3: [10.0, 11.6, 13.0, 14.5, 16.2, 18.0],
        p15: [11.0, 12.8, 14.5, 16.2, 18.1, 20.1],
        p50: [12.2, 14.3, 16.3, 18.3, 20.5, 22.9],
        p85: [13.7, 16.1, 18.5, 21.0, 23.8, 26.8],
        p97: [15.1, 17.8, 20.7, 23.8, 27.1, 30.8]
      };
      estCurves = {
        p3: [81, 89, 96, 102, 107, 113],
        p15: [84, 92, 99, 106, 111, 117],
        p50: [87, 96, 103, 110, 116, 122],
        p85: [90, 99, 107, 114, 121, 127],
        p97: [93, 103, 111, 118, 125, 132]
      };
      pesoMinY = 8; pesoMaxY = 32;
      estMinY = 78; estMaxY = 136;
    } else {
      var baseAge = Math.max(20, idadeNum - 2);
      ages = [baseAge, baseAge + 1, baseAge + 2, baseAge + 3, baseAge + 4];
      pesoCurves = {
        p3: [54, 54.5, 55, 55.2, 55.5],
        p15: [62, 62.4, 62.8, 63, 63.2],
        p50: [72, 72.5, 73, 73.2, 73.5],
        p85: [84, 84.5, 85, 85.4, 85.8],
        p97: [96, 96.5, 97, 97.5, 98]
      };
      estCurves = {
        p3: [156, 156, 156, 155.8, 155.6],
        p15: [163, 163, 163, 162.8, 162.7],
        p50: [171, 171, 171, 170.9, 170.8],
        p85: [179, 179, 179, 178.9, 178.8],
        p97: [186, 186, 186, 185.9, 185.8]
      };
      pesoMinY = 48; pesoMaxY = 104;
      estMinY = 150; estMaxY = 192;
    }

    function mapPatientPoints(serie, fallbackVal) {
      if (!serie || serie.length === 0) {
        return [{ age: idadeNum, data: sp.paciente.ultimaConsulta, valor: fallbackVal }];
      }
      var pts = [];
      var count = serie.length;
      for (var j = 0; j < count; j++) {
        var num = Number(serie[j].valor);
        if (isNaN(num)) continue;
        // Distribui pontos recentes até a idade atual
        var agePos = idadeNum - (count - 1 - j) * 0.5;
        if (agePos < ages[0]) agePos = ages[0];
        if (agePos > ages[ages.length - 1]) agePos = ages[ages.length - 1];
        pts.push({ age: agePos, data: serie[j].data, valor: num });
      }
      return pts;
    }

    var pesoPts = mapPatientPoints(pesoSerie, isPediatric ? 18.5 : 73);
    var estPts = mapPatientPoints(estaturaSerie, isPediatric ? 110 : 171);

    var pesoSvg = buildPercentileChartSvg({
      title: "Percentis de Peso por Idade",
      unit: "kg",
      ages: ages,
      minY: pesoMinY,
      maxY: pesoMaxY,
      curves: pesoCurves,
      patientPoints: pesoPts
    });

    var estSvg = buildPercentileChartSvg({
      title: "Percentis de Estatura por Idade",
      unit: "cm",
      ages: ages,
      minY: estMinY,
      maxY: estMaxY,
      curves: estCurves,
      patientPoints: estPts
    });

    return (
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Gráficos de Percentis por Idade — Peso e Estatura</h2>' +
            '<p class="card-subtitle">Curvas de referência populacional (P3, P15, P50, P85, P97) com evolução do paciente em azul.</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="metric-card">' +
            '<strong style="display:block;margin-bottom:6px;">Peso por Idade (kg)</strong>' +
            pesoSvg +
          '</div>' +
          '<div class="metric-card">' +
            '<strong style="display:block;margin-bottom:6px;">Estatura por Idade (cm)</strong>' +
            estSvg +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function render(container, ctx) {
    var sp = ctx.specialty;
    var spState = ctx.specialtyState;
    var exames = spState.exames;
    var historico = spState.historico || [];
    var metricas = spState.metricas || sp.metricasHistorico || [];

    var html = '<div class="stack">';

    // 1. Tabela Evolutiva de Exames + Botões Editar / Importar Laudo Simulado
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Tabela Evolutiva de Resultados de Exames</h2>' +
            '<p class="card-subtitle">Comparativo automático frente às faixas de referência e variação em relação ao exame anterior.</p>' +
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

    // Tabela Responsiva
    html += '<div class="table-responsive"><table class="exam-table"><thead><tr>' +
      '<th>Biomarcador (Ref.)</th>';
    for (var d = 0; d < exames.datas.length; d++) {
      html += '<th>' + escapeHtml(exames.datas[d]) + '</th>';
    }
    html += '</tr></thead><tbody>';

    for (var i = 0; i < exames.biomarcadores.length; i++) {
      var bio = exames.biomarcadores[i];
      html +=
        '<tr>' +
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
          html +=
            '<td>' +
              '<span class="exam-cell-val">' + escapeHtml(val) + '</span>' +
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

    // 2. Indicadores de Evolução Clínica (Editáveis pelo Médico — ex: Peso, Altura, PA)
    html +=
      '<div class="card stack">' +
        '<div class="card-header">' +
          '<div>' +
            '<h2 class="card-title">Indicadores de Evolução Clínica</h2>' +
            '<p class="card-subtitle">Acompanhamento longitudinal preenchido e atualizado pelo médico em consulta (ex: peso, estatura, PA, escores).</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid-2">';

    for (var m = 0; m < metricas.length; m++) {
      var met = metricas[m];
      var isEditingThis = editingMetricIdx === m;
      html +=
        '<div class="metric-card stack">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<strong>' + escapeHtml(met.nome) + ' (' + escapeHtml(met.unidade) + ')</strong>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-edit-metric" data-metric-idx="' + m + '">' +
              (isEditingThis ? 'Fechar' : '+ Atualizar / Editar') +
            '</button>' +
          '</div>' +
          '<div class="metric-series">';

      for (var s = 0; s < met.serie.length; s++) {
        var pt = met.serie[s];
        html +=
          '<div class="metric-point">' +
            '<div style="font-size:0.75rem;color:var(--text-muted);">' + escapeHtml(pt.data) + '</div>' +
            '<div style="font-size:1.05rem;font-weight:700;">' + escapeHtml(pt.valor) + '</div>' +
          '</div>';
      }
      html += '</div>';

      if (isEditingThis) {
        html +=
          '<div class="stack" style="padding-top:8px;border-top:1px solid var(--border-color);">' +
            '<div style="font-size:0.84rem;font-weight:600;">Adicionar nova medição (' + escapeHtml(met.unidade) + '):</div>' +
            '<div class="grid-2">' +
              '<input type="text" class="form-control" id="new-metric-date-' + m + '" value="' + getTodayBR() + '" placeholder="DD/MM/AAAA" aria-label="Data da medição">' +
              '<input type="text" class="form-control" id="new-metric-val-' + m + '" placeholder="Novo valor (ex: 72.5)" aria-label="Valor da medição">' +
            '</div>' +
            '<div class="block-actions" style="margin-top:0;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="add-metric-point" data-metric-idx="' + m + '">Salvar Nova Medição</button>' +
            '</div>' +
          '</div>';
      }
      html += '</div>';
    }
    html += '</div></div>';

    // 2.5. Gráficos de Percentis por Idade (Peso e Estatura)
    html += buildGrowthPercentileSection(sp, metricas);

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
            '<button type="button" class="btn btn-change" data-action="toggle-remarcacao">Gerar CSV de Retorno e Enviar Nova Triagem</button>' +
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

    if (showRemarcacaoCard) {
      var msgRec = buildReceptionWhatsApp(sp);
      html +=
        '<div class="card card-change stack" id="remarcacao-card">' +
          '<h3 class="card-title">Mensagem de Remarcação para a Recepção (WhatsApp)</h3>' +
          '<pre class="preview-box">' + escapeHtml(msgRec) + '</pre>' +
          '<div class="block-actions">' +
            '<button type="button" class="btn btn-primary" data-action="download-retorno-csv">Baixar CSV de Retorno (.csv)</button>' +
            '<button type="button" class="btn btn-secondary" data-action="copy-remarcacao">Copiar Mensagem WhatsApp</button>' +
            '<button type="button" class="btn btn-change" data-action="simular-link-paciente">Simular Paciente Abrindo o Link ↗</button>' +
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
        ctx.showToast("Novo exame adicionado à tabela evolutiva e registrado no histórico!");
      });
    }

    // Bind events — Métricas (Peso, Altura, PA, etc.)
    var metricBtns = container.querySelectorAll('[data-action="toggle-edit-metric"]');
    for (var mb = 0; mb < metricBtns.length; mb++) {
      metricBtns[mb].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-metric-idx"));
        editingMetricIdx = editingMetricIdx === idx ? -1 : idx;
        render(container, ctx);
      });
    }

    var addMetricBtns = container.querySelectorAll('[data-action="add-metric-point"]');
    for (var am = 0; am < addMetricBtns.length; am++) {
      addMetricBtns[am].addEventListener("click", function () {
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
        global.AppState.updateCurrentSpecialtyState(function (s, spec) {
          if (!s.metricas) {
            s.metricas = JSON.parse(JSON.stringify(spec.metricasHistorico || []));
          }
          if (s.metricas[idx]) {
            s.metricas[idx].serie.push({ data: newDate || getTodayBR(), valor: newVal });
          }
        });
        ctx.showToast("Nova medição registrada com sucesso!");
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

    // Bind events — Remarcação
    var remBtn = container.querySelector('[data-action="toggle-remarcacao"]');
    if (remBtn) {
      remBtn.addEventListener("click", function () {
        showRemarcacaoCard = !showRemarcacaoCard;
        render(container, ctx);
      });
    }

    var copyRemBtn = container.querySelector('[data-action="copy-remarcacao"]');
    if (copyRemBtn) {
      copyRemBtn.addEventListener("click", function () {
        ctx.copyText(buildReceptionWhatsApp(sp), "Mensagem de remarcação copiada para o WhatsApp!");
      });
    }

    var dlRetBtn = container.querySelector('[data-action="download-retorno-csv"]');
    if (dlRetBtn) {
      dlRetBtn.addEventListener("click", function () {
        var payload = global.CsvCodec.buildTriagemPayloadFromState(sp, spState, "retorno");
        var csv = global.CsvCodec.serializeTriagem(payload);
        var filename = "triagem_" + sp.id + "_retorno.csv";
        global.CsvCodec.downloadCsv(filename, csv);
        ctx.showToast("CSV de Retorno gerado (" + filename + ")!");
      });
    }

    var simLinkBtn = container.querySelector('[data-action="simular-link-paciente"]');
    if (simLinkBtn) {
      simLinkBtn.addEventListener("click", function () {
        var payload = global.CsvCodec.buildTriagemPayloadFromState(sp, spState, "retorno");
        var csv = global.CsvCodec.serializeTriagem(payload);
        try {
          global.localStorage.setItem("jornada_paciente_preview_csv", csv);
        } catch (e) {
          // fallback query params
        }
        global.open("./paciente.html?preview=1&esp=" + encodeURIComponent(sp.id) + "&modo=retorno", "_blank");
        ctx.showToast("Abrindo visão do paciente em nova aba!");
      });
    }
  }

  global.HistoricoTab = {
    render: render
  };
})(window);
