import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PERCENTILE_JS = ROOT / "js" / "percentileEngine.js"
NODE_BIN = shutil.which("node")


def run_node_json(js_snippet: str):
    assert NODE_BIN is not None, "Node.js é necessário para testar percentileEngine.js"
    script = f"""
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync({json.dumps(str(PERCENTILE_JS))}, 'utf8');
const sandbox = {{ window: {{}} }};
sandbox.globalThis = sandbox.window;
vm.runInNewContext(code, sandbox);
const PercentileEngine = sandbox.window.PercentileEngine;
const result = (function() {{
{js_snippet}
}})();
process.stdout.write(JSON.stringify(result));
"""
    proc = subprocess.run(
        [NODE_BIN, "-e", script],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


def test_pediatric_who_weight_and_height_percentiles():
    res = run_node_json(
        """
        // Menino 5 anos (60 meses): OMS M_peso = 18.3366 kg -> P50; 19.2 kg -> ~P61-P70
        const wMedian = PercentileEngine.computePediatricWhoPercentile("Peso Corporal", 18.34, "M", 60);
        const wAbove = PercentileEngine.computePediatricWhoPercentile("Peso Corporal", 19.5, "M", 60);
        const hMedian = PercentileEngine.computePediatricWhoPercentile("Estatura", 109.96, "M", 60);
        const wExtremeHigh = PercentileEngine.computePediatricWhoPercentile("Peso", 60.0, "M", 60);
        const wExtremeLow = PercentileEngine.computePediatricWhoPercentile("Peso", 5.0, "M", 60);
        const girlBmi = PercentileEngine.computePediatricWhoPercentile("IMC", 15.24, "F", 60);
        return { wMedian, wAbove, hMedian, wExtremeHigh, wExtremeLow, girlBmi };
        """
    )

    assert 48 <= res["wMedian"]["percentile"] <= 52
    assert res["wMedian"]["method"] == "who_lms"
    assert 55 <= res["wAbove"]["percentile"] <= 75
    assert 48 <= res["hMedian"]["percentile"] <= 52
    assert res["wExtremeHigh"]["percentile"] == 99
    assert res["wExtremeLow"]["percentile"] == 1
    assert 48 <= res["girlBmi"]["percentile"] <= 52


def test_lab_biomarker_reference_range_cdf_and_formatting():
    res = run_node_json(
        """
        // Faixa [70, 99]: midpoint = 84.5 -> P50; 99 -> ~P97-P98; 70 -> ~P2-P3
        const mid = PercentileEngine.computeReferenceRangePercentile(84.5, 70, 99);
        const highEdge = PercentileEngine.computeReferenceRangePercentile(99, 70, 99);
        const lowEdge = PercentileEngine.computeReferenceRangePercentile(70, 70, 99);
        const veryHigh = PercentileEngine.computeReferenceRangePercentile(300, 70, 99);
        const veryLow = PercentileEngine.computeReferenceRangePercentile(10, 70, 99);

        const fmtKg = PercentileEngine.formatValueWithPercentile(19.2, "kg", 68);
        const fmtLab = PercentileEngine.formatValueWithPercentile(118, "mg/dL", 74);
        return { mid, highEdge, lowEdge, veryHigh, veryLow, fmtKg, fmtLab };
        """
    )

    assert res["mid"]["percentile"] == 50
    assert 96 <= res["highEdge"]["percentile"] <= 99
    assert 1 <= res["lowEdge"]["percentile"] <= 4
    assert res["veryHigh"]["percentile"] == 99
    assert res["veryLow"]["percentile"] == 1
    assert res["fmtKg"] == "19,2 kg (P68)"
    assert res["fmtLab"] == "118 mg/dL (P74)"


def test_clinical_metric_dispatches_pediatric_vs_adult():
    res = run_node_json(
        """
        const ped = PercentileEngine.computeClinicalMetricPercentile("Peso Corporal", 19.2, {
          sexo: "M",
          dataNascimento: "18/07/2021",
          refDate: "18/07/2026"
        });
        const adult = PercentileEngine.computeClinicalMetricPercentile("Peso Corporal", 65.0, {
          sexo: "F",
          dataNascimento: "14/05/1984",
          refDate: "16/12/2026"
        });
        return { ped, adult };
        """
    )

    assert res["ped"]["method"] == "who_lms"
    assert 1 <= res["ped"]["percentile"] <= 99
    assert res["adult"]["method"] == "normal_cdf"
    assert 48 <= res["adult"]["percentile"] <= 52
