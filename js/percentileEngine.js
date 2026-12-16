/* percentileEngine.js — Cálculo determinístico puro de percentil exato (Curvas OMS LMS pediátricas + CDF normal) */
(function (global) {
  "use strict";

  // Pontos âncora OMS LMS [meses, L, M, S] por sexo ("M" / "F")
  // Peso-por-idade (kg), Estatura-por-idade (cm) e IMC-por-idade (kg/m2) — OMS 2006/2007 (0 a 19 anos / 228 meses)
  var WHO_LMS = {
    peso: {
      M: [
        [0, 0.3487, 3.3464, 0.14602],
        [6, 0.1970, 7.9340, 0.10958],
        [12, 0.1738, 9.6479, 0.10800],
        [24, 0.0820, 12.1515, 0.11126],
        [36, -0.0290, 14.3429, 0.11722],
        [48, -0.1419, 16.3489, 0.12352],
        [60, -0.2449, 18.3366, 0.12961],
        [72, -0.3400, 20.5100, 0.13600],
        [84, -0.4300, 22.9000, 0.14400],
        [96, -0.5100, 25.4200, 0.15300],
        [108, -0.5700, 28.1300, 0.16200],
        [120, -0.6000, 31.1600, 0.17000],
        [144, -0.5200, 39.8000, 0.17800],
        [168, -0.4000, 50.8000, 0.16500],
        [192, -0.3200, 60.8000, 0.14800],
        [216, -0.2800, 67.2000, 0.13600],
        [228, -0.2600, 69.5000, 0.13200]
      ],
      F: [
        [0, 0.3809, 3.2322, 0.14171],
        [6, 0.0270, 7.2970, 0.11872],
        [12, -0.0020, 8.9481, 0.11900],
        [24, -0.1190, 11.4775, 0.12130],
        [36, -0.2240, 13.8503, 0.12680],
        [48, -0.3130, 16.0697, 0.13420],
        [60, -0.3830, 18.2193, 0.14210],
        [72, -0.4300, 20.2000, 0.14900],
        [84, -0.4600, 22.4000, 0.15700],
        [96, -0.4700, 25.0000, 0.16500],
        [108, -0.4600, 28.2000, 0.17200],
        [120, -0.4200, 31.9000, 0.17700],
        [144, -0.3500, 41.5000, 0.17300],
        [168, -0.3000, 50.3000, 0.15500],
        [192, -0.2800, 55.2000, 0.14200],
        [216, -0.2600, 56.8000, 0.13600],
        [228, -0.2500, 57.5000, 0.13400]
      ]
    },
    estatura: {
      M: [
        [0, 1, 49.8842, 0.03795],
        [6, 1, 67.6236, 0.03165],
        [12, 1, 75.7488, 0.03117],
        [24, 1, 87.1161, 0.03507],
        [36, 1, 96.0835, 0.03813],
        [48, 1, 103.3273, 0.04031],
        [60, 1, 109.9638, 0.04195],
        [72, 1, 115.9509, 0.04296],
        [84, 1, 121.7338, 0.04393],
        [96, 1, 127.2683, 0.04493],
        [108, 1, 132.5762, 0.04596],
        [120, 1, 137.7759, 0.04701],
        [144, 1, 149.0883, 0.04917],
        [168, 1, 163.1773, 0.04684],
        [192, 1, 172.9277, 0.04277],
        [216, 1, 176.1360, 0.04150],
        [228, 1, 176.5432, 0.04125]
      ],
      F: [
        [0, 1, 49.1477, 0.03790],
        [6, 1, 65.7311, 0.03348],
        [12, 1, 74.0150, 0.03363],
        [24, 1, 85.7153, 0.03690],
        [36, 1, 95.0515, 0.03949],
        [48, 1, 102.7312, 0.04135],
        [60, 1, 109.4233, 0.04275],
        [72, 1, 115.1244, 0.04372],
        [84, 1, 120.8081, 0.04469],
        [96, 1, 126.5993, 0.04568],
        [108, 1, 132.4879, 0.04667],
        [120, 1, 138.5877, 0.04762],
        [144, 1, 151.2442, 0.04538],
        [168, 1, 159.7866, 0.04155],
        [192, 1, 162.5484, 0.04026],
        [216, 1, 163.1000, 0.03995],
        [228, 1, 163.1757, 0.03990]
      ]
    },
    imc: {
      M: [
        [0, -0.3053, 13.4069, 0.09561],
        [12, -0.2500, 16.8200, 0.08150],
        [24, -0.3800, 15.9800, 0.08120],
        [36, -0.5200, 15.5600, 0.08250],
        [48, -0.6500, 15.3200, 0.08500],
        [60, -0.7387, 15.2641, 0.08850],
        [72, -0.8500, 15.3000, 0.09350],
        [96, -1.0500, 15.7500, 0.10400],
        [120, -1.1800, 16.4500, 0.11400],
        [144, -1.1500, 17.5000, 0.12000],
        [168, -1.0200, 19.0000, 0.12100],
        [192, -0.8800, 20.5000, 0.11800],
        [228, -0.7500, 22.1500, 0.11500]
      ],
      F: [
        [0, -0.3833, 13.3363, 0.09255],
        [12, -0.3000, 16.4000, 0.08400],
        [24, -0.4200, 15.7000, 0.08550],
        [36, -0.5500, 15.4000, 0.08800],
        [48, -0.6800, 15.2500, 0.09200],
        [60, -0.8000, 15.2400, 0.09600],
        [72, -0.9200, 15.2700, 0.10200],
        [96, -1.0800, 15.7000, 0.11200],
        [120, -1.1200, 16.6000, 0.12100],
        [144, -1.0500, 18.0000, 0.12600],
        [168, -0.9200, 19.6000, 0.12500],
        [192, -0.8200, 20.7000, 0.12100],
        [228, -0.7500, 21.4000, 0.11800]
      ]
    }
  };

  function clampPercentile(p) {
    var rounded = Math.round(p);
    if (rounded < 1) return 1;
    if (rounded > 99) return 99;
    return rounded;
  }

  // Função de distribuição normal acumulada (Abramowitz & Stegun 7.1.26)
  function normalCdf(z) {
    var x = Number(z);
    if (isNaN(x)) return 0.5;
    var sign = x < 0 ? -1 : 1;
    var absX = Math.abs(x) / Math.SQRT2;
    var t = 1.0 / (1.0 + 0.3275911 * absX);
    var a1 = 0.254829592;
    var a2 = -0.284496736;
    var a3 = 1.421413741;
    var a4 = -1.453152027;
    var a5 = 1.061405429;
    var erf = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
    return 0.5 * (1.0 + sign * erf);
  }

  function zScoreToPercentile(z) {
    return clampPercentile(normalCdf(z) * 100);
  }

  function parseDateBR(dateStr) {
    var m = String(dateStr || "").trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return null;
    var dd = parseInt(m[1], 10);
    var mm = parseInt(m[2], 10) - 1;
    var yyyy = parseInt(m[3], 10);
    var d = new Date(yyyy, mm, dd);
    if (isNaN(d.getTime())) return null;
    return d;
  }

  function calculateAgeMonths(dataNascimentoBR, refDateBR) {
    var birth = parseDateBR(dataNascimentoBR);
    if (!birth) return null;
    var ref = refDateBR ? parseDateBR(refDateBR) : new Date();
    if (!ref) ref = new Date();
    var months = (ref.getFullYear() - birth.getFullYear()) * 12 + (ref.getMonth() - birth.getMonth());
    var dayDiff = ref.getDate() - birth.getDate();
    var exactMonths = months + dayDiff / 30.4375;
    return exactMonths < 0 ? 0 : exactMonths;
  }

  function interpolateLms(table, ageMonths) {
    if (!table || table.length === 0) return null;
    var m = Number(ageMonths);
    if (m <= table[0][0]) {
      return { L: table[0][1], M: table[0][2], S: table[0][3] };
    }
    var last = table[table.length - 1];
    if (m >= last[0]) {
      return { L: last[1], M: last[2], S: last[3] };
    }
    for (var i = 0; i < table.length - 1; i++) {
      var a = table[i];
      var b = table[i + 1];
      if (m >= a[0] && m <= b[0]) {
        var ratio = (m - a[0]) / (b[0] - a[0]);
        return {
          L: a[1] + (b[1] - a[1]) * ratio,
          M: a[2] + (b[2] - a[2]) * ratio,
          S: a[3] + (b[3] - a[3]) * ratio
        };
      }
    }
    return { L: last[1], M: last[2], S: last[3] };
  }

  function normalizeAnthropometricMetric(metricName) {
    var n = String(metricName || "").toLowerCase();
    if (n.indexOf("imc") !== -1 || n.indexOf("bmi") !== -1) return "imc";
    if (n.indexOf("peso") !== -1) return "peso";
    if (n.indexOf("estatura") !== -1 || n.indexOf("altura") !== -1) return "estatura";
    return null;
  }

  function computePediatricWhoPercentile(metricName, value, sex, ageMonths) {
    var num = Number(value);
    if (isNaN(num) || num <= 0) return null;
    var key = normalizeAnthropometricMetric(metricName);
    if (!key || !WHO_LMS[key]) return null;
    var sx = String(sex || "M").toUpperCase() === "F" ? "F" : "M";
    var lms = interpolateLms(WHO_LMS[key][sx], ageMonths);
    if (!lms || lms.M <= 0 || lms.S <= 0) return null;

    var z;
    if (Math.abs(lms.L) < 1e-6) {
      z = Math.log(num / lms.M) / lms.S;
    } else {
      z = (Math.pow(num / lms.M, lms.L) - 1) / (lms.L * lms.S);
    }

    return {
      zScore: z,
      percentile: zScoreToPercentile(z),
      method: "who_lms"
    };
  }

  function computeReferenceRangePercentile(value, refMin, refMax) {
    var num = Number(value);
    var minVal = Number(refMin);
    var maxVal = Number(refMax);
    if (isNaN(num) || isNaN(minVal) || isNaN(maxVal) || maxVal <= minVal) return null;
    var mu = (minVal + maxVal) / 2;
    var sigma = (maxVal - minVal) / 3.92;
    if (sigma <= 0) return null;
    var z = (num - mu) / sigma;
    return {
      zScore: z,
      percentile: zScoreToPercentile(z),
      method: "normal_cdf"
    };
  }

  function inferDefaultRangeForMetric(metricName, sex) {
    var n = String(metricName || "").toLowerCase();
    var isF = String(sex || "M").toUpperCase() === "F";
    if (n.indexOf("peso") !== -1) return isF ? [50, 80] : [62, 95];
    if (n.indexOf("estatura") !== -1 || n.indexOf("altura") !== -1) return isF ? [152, 174] : [164, 188];
    if (n.indexOf("imc") !== -1) return [18.5, 24.9];
    if (n.indexOf("sist") !== -1 || n.indexOf("press") !== -1) return [100, 129];
    if (n.indexOf("diast") !== -1) return [60, 84];
    if (n.indexOf("freq") !== -1 || n.indexOf("fc") !== -1) return [55, 95];
    if (n.indexOf("escore") !== -1 || n.indexOf("dor") !== -1 || n.indexOf("eva") !== -1) return [0, 10];
    return null;
  }

  function computeClinicalMetricPercentile(metricName, value, options) {
    var opts = options || {};
    var num = parseFloat(String(value).replace(",", "."));
    if (isNaN(num)) return null;

    var ageMonths = typeof opts.ageMonths === "number" ? opts.ageMonths : null;
    if (ageMonths === null && opts.dataNascimento) {
      ageMonths = calculateAgeMonths(opts.dataNascimento, opts.refDate);
    }

    var anthroKey = normalizeAnthropometricMetric(metricName);
    if (anthroKey && ageMonths !== null && ageMonths < 228) {
      return computePediatricWhoPercentile(anthroKey, num, opts.sexo || "M", ageMonths);
    }

    if (opts.refMin !== undefined && opts.refMax !== undefined) {
      return computeReferenceRangePercentile(num, opts.refMin, opts.refMax);
    }

    var inferred = inferDefaultRangeForMetric(metricName, opts.sexo);
    if (inferred) {
      return computeReferenceRangePercentile(num, inferred[0], inferred[1]);
    }

    // Fallback: usa a própria série se houver dispersão
    if (Array.isArray(opts.seriesValues) && opts.seriesValues.length >= 2) {
      var nums = opts.seriesValues
        .map(function (v) { return parseFloat(String(v).replace(",", ".")); })
        .filter(function (v) { return !isNaN(v); });
      if (nums.length >= 2) {
        var minS = Math.min.apply(null, nums);
        var maxS = Math.max.apply(null, nums);
        if (maxS > minS) {
          return computeReferenceRangePercentile(num, minS * 0.9, maxS * 1.1);
        }
        return { zScore: 0, percentile: 50, method: "normal_cdf" };
      }
    }

    return null;
  }

  function formatNumberBR(val) {
    var s = String(val);
    var num = Number(val);
    if (!isNaN(num) && s.indexOf("/") === -1) {
      return String(num).replace(".", ",");
    }
    return s;
  }

  function formatValueWithPercentile(value, unit, percentile) {
    var valStr = formatNumberBR(value);
    var unitPart = unit ? (" " + unit) : "";
    if (typeof percentile === "number" && !isNaN(percentile)) {
      return valStr + unitPart + " (P" + clampPercentile(percentile) + ")";
    }
    return valStr + unitPart;
  }

  function resolveAgeYears(options) {
    var opts = options || {};
    if (typeof opts.ageMonths === "number" && !isNaN(opts.ageMonths)) {
      return opts.ageMonths / 12;
    }
    if (typeof opts.ageYears === "number" && !isNaN(opts.ageYears)) {
      return opts.ageYears;
    }
    if (opts.dataNascimento) {
      var m = calculateAgeMonths(opts.dataNascimento, opts.refDate);
      if (m !== null && !isNaN(m)) return m / 12;
    }
    if (opts.idade !== undefined && opts.idade !== null) {
      var parsed = parseInt(String(opts.idade), 10);
      if (!isNaN(parsed)) return parsed;
    }
    return null;
  }

  function shouldShowWhoPercentile(metricName, options) {
    var opts = options || {};
    if (opts.source === "exam") return false;
    var anthroKey = normalizeAnthropometricMetric(metricName);
    if (!anthroKey) return false;
    if (opts.specialtyId === "pediatria") return true;
    var ageYears = resolveAgeYears(opts);
    return ageYears !== null && ageYears < 19;
  }

  function parseNumericValue(raw) {
    if (raw === null || raw === undefined) {
      return { valid: false, primary: null, secondary: null, isCompound: false };
    }
    if (typeof raw === "number") {
      if (isNaN(raw)) return { valid: false, primary: null, secondary: null, isCompound: false };
      return { valid: true, primary: raw, secondary: null, isCompound: false };
    }
    var str = String(raw).trim();
    if (!str) {
      return { valid: false, primary: null, secondary: null, isCompound: false };
    }
    var slashMatch = str.match(/(-?\d+(?:[.,]\d+)?)\s*\/\s*(-?\d+(?:[.,]\d+)?)/);
    if (slashMatch) {
      var p1 = parseFloat(slashMatch[1].replace(",", "."));
      var p2 = parseFloat(slashMatch[2].replace(",", "."));
      if (!isNaN(p1) && !isNaN(p2)) {
        return { valid: true, primary: p1, secondary: p2, isCompound: true };
      }
    }
    var singleMatch = str.match(/-?\d+(?:[.,]\d+)?/);
    if (singleMatch) {
      var num = parseFloat(singleMatch[0].replace(",", "."));
      if (!isNaN(num)) {
        return { valid: true, primary: num, secondary: null, isCompound: false };
      }
    }
    return { valid: false, primary: null, secondary: null, isCompound: false };
  }

  function classifyChartMode(indicator, context) {
    var ind = indicator || {};
    var ctx = context || {};
    var source = ind.source || ctx.source || "metric";
    var nome = String(ind.nome || "");
    var unidade = String(ind.unidade || "");

    if (source !== "exam" && shouldShowWhoPercentile(nome, {
      specialtyId: ctx.specialtyId,
      ageMonths: ctx.ageMonths,
      ageYears: ctx.ageYears,
      dataNascimento: ctx.dataNascimento,
      idade: ctx.idade,
      refDate: ctx.refDate,
      source: source
    })) {
      return "who_percentile";
    }

    if (source === "exam") {
      return "line_reference";
    }

    var text = (nome + " " + unidade).toLowerCase();
    var barPatterns = [
      "dias", "crise", "epis", "escala", "escore", "eva", "0-10",
      "midas", "ipss", "gad", "snot", "masi", "noct", "lesões", "lesoes",
      "vezes", "ep/sem", "pts", "pontos", "frequência de", "frequencia de",
      "contagem", "sintoma"
    ];
    for (var i = 0; i < barPatterns.length; i++) {
      if (text.indexOf(barPatterns[i]) !== -1) {
        return "bars";
      }
    }
    if (unidade.toLowerCase().trim() === "un") {
      return "bars";
    }

    return "line_reference";
  }

  function formatSignedDelta(diff) {
    var rounded = Math.round(diff * 100) / 100;
    if (rounded === 0) return "0";
    var sign = rounded > 0 ? "+" : "-";
    return sign + String(Math.abs(rounded)).replace(".", ",");
  }

  function computeDeltaSummary(series, unit) {
    var list = Array.isArray(series) ? series : [];
    var unitPart = unit ? (" " + unit) : "";
    var validPts = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var parsed = parseNumericValue(item && item.valor !== undefined ? item.valor : item);
      if (parsed.valid) {
        validPts.push({
          raw: item && item.valor !== undefined ? item.valor : item,
          data: item && item.data ? item.data : "",
          parsed: parsed
        });
      }
    }
    if (validPts.length === 0) {
      return {
        hasData: false,
        anteriorText: "—",
        atualText: "—",
        deltaText: "Sem dados",
        direction: "flat"
      };
    }
    var last = validPts[validPts.length - 1];
    var atualText = formatNumberBR(last.raw) + unitPart;
    if (validPts.length === 1) {
      return {
        hasData: true,
        anteriorText: "—",
        atualText: atualText,
        deltaText: "1º registro",
        direction: "flat"
      };
    }
    var prev = validPts[validPts.length - 2];
    var anteriorText = formatNumberBR(prev.raw) + unitPart;
    var diff1 = last.parsed.primary - prev.parsed.primary;
    var direction = diff1 > 0 ? "up" : (diff1 < 0 ? "down" : "flat");
    var deltaText;
    if (last.parsed.isCompound && prev.parsed.isCompound) {
      var diff2 = last.parsed.secondary - prev.parsed.secondary;
      if (diff1 === 0 && diff2 === 0) {
        deltaText = "Estável (0" + unitPart + ")";
      } else {
        deltaText = formatSignedDelta(diff1) + "/" + formatSignedDelta(diff2) + unitPart;
      }
    } else {
      deltaText = diff1 === 0 ? ("Estável (0" + unitPart + ")") : (formatSignedDelta(diff1) + unitPart);
    }
    return {
      hasData: true,
      anteriorText: anteriorText,
      atualText: atualText,
      deltaText: deltaText,
      deltaValue: Math.round(diff1 * 100) / 100,
      direction: direction
    };
  }

  function lmsValueForZ(lms, z) {
    if (!lms || lms.M <= 0 || lms.S <= 0) return null;
    if (Math.abs(lms.L) < 1e-6) {
      return lms.M * Math.exp(lms.S * z);
    }
    var base = 1 + lms.L * lms.S * z;
    if (base <= 0) return lms.M * 0.5;
    return lms.M * Math.pow(base, 1 / lms.L);
  }

  function computeWhoCurvePoints(metricName, sex, agesYears) {
    var key = normalizeAnthropometricMetric(metricName);
    if (!key || !WHO_LMS[key]) return null;
    var sx = String(sex || "M").toUpperCase() === "F" ? "F" : "M";
    var table = WHO_LMS[key][sx];
    var zMap = { p3: -1.8808, p15: -1.0364, p50: 0, p85: 1.0364, p97: 1.8808 };
    var curves = { p3: [], p15: [], p50: [], p85: [], p97: [] };
    var keys = ["p3", "p15", "p50", "p85", "p97"];
    for (var i = 0; i < agesYears.length; i++) {
      var lms = interpolateLms(table, agesYears[i] * 12);
      for (var k = 0; k < keys.length; k++) {
        var ck = keys[k];
        var v = lmsValueForZ(lms, zMap[ck]);
        curves[ck].push(Math.round(v * 10) / 10);
      }
    }
    return curves;
  }

  global.PercentileEngine = {
    normalCdf: normalCdf,
    zScoreToPercentile: zScoreToPercentile,
    calculateAgeMonths: calculateAgeMonths,
    normalizeAnthropometricMetric: normalizeAnthropometricMetric,
    shouldShowWhoPercentile: shouldShowWhoPercentile,
    parseNumericValue: parseNumericValue,
    classifyChartMode: classifyChartMode,
    computeDeltaSummary: computeDeltaSummary,
    computeWhoCurvePoints: computeWhoCurvePoints,
    computePediatricWhoPercentile: computePediatricWhoPercentile,
    computeReferenceRangePercentile: computeReferenceRangePercentile,
    computeClinicalMetricPercentile: computeClinicalMetricPercentile,
    formatNumberBR: formatNumberBR,
    formatValueWithPercentile: formatValueWithPercentile
  };
})(window);
