"""State satu sesi dan laporan RiskSense. Inferensi tetap di prediction.py."""
import csv
from math import isfinite

from prediction import ROOT, predict, sample

PAGES = ("Ringkasan", "Simulasi", "Evaluasi", "Faktor Model")
PRESETS = ("Pembayaran rutin", "Dua pembayaran terakhir terlewat")
HISTORY = [
    dict(month=month, status=f"PAY_{0 if i == 1 else i}", bill=f"BILL_AMT{i}", paid=f"PAY_AMT{i}")
    for i, month in enumerate(("September", "Agustus", "Juli", "Juni", "Mei", "April"), 1)
]
MODELS = {
    "FNN_1bln": "FNN 1 bulan",
    "XGBoost_1bln": "XGBoost 1 bulan",
    "FNN_6bln": "FNN 6 bulan",
    "XGBoost_6bln": "XGBoost 6 bulan",
    "XGBoost_6bln_K07": "XGBoost K07",
}


def result(bundle, row, name):
    score, label = predict(bundle, row)
    return {"title": name, "score": score, "label": label, "row": row}


def initial_state(bundle):
    presets = [result(bundle, sample(bool(i)), title) for i, title in enumerate(PRESETS)]
    return dict(page=PAGES[0], rail=None, presets=presets, selected=0, revision=0,
                active=presets[0], draft=presets[0]["row"].copy(), error="")


def category_codes(bundle):
    """Gunakan kode yang benar-benar dikenali encoder, termasuk -2, -1 dan 0."""
    encoder = bundle["model"][0].named_transformers_["cat"]
    return {key: values.tolist() for key, values in
            zip(encoder.feature_names_in_, encoder.categories_, strict=True)}


def safe_number(value):
    return type(value) in (int, float) and abs(value) < 2**53 and isfinite(value)


def valid_row(row, bundle):
    if not isinstance(row, dict) or set(row) != set(bundle["features"]):
        return False
    codes = category_codes(bundle)
    for key, value in row.items():
        if not safe_number(value):
            return False
        if key in codes and value not in codes[key]:
            return False
        if not key.startswith(("BILL_AMT", "PAY_AMT")) and not float(value).is_integer():
            return False
        if key.startswith("PAY_AMT") and value < 0:
            return False
    return row["LIMIT_BAL"] > 0 and row["AGE"] > 0


def apply_action(state, action, bundle):
    """Satu aksi per kiriman. Perubahan tampilan tidak menjalankan inferensi."""
    if not isinstance(action, dict):
        return
    kind, value = action.get("type"), action.get("value")
    if kind in ("rail", "page") and state["page"] == "Simulasi":
        # Simpan juga isian kosong saat berpindah. Draf tidak pernah menjadi
        # sumber hasil atau grafik sebelum submit berhasil.
        draft = action.get("draft")
        if isinstance(draft, dict) and set(draft) == set(bundle["features"]):
            state["draft"] = {k: v if safe_number(v) else None for k, v in draft.items()}
    if kind == "rail" and isinstance(value, bool):
        state["rail"] = value
        return
    state["error"] = ""
    if kind == "page" and value in PAGES:
        state["page"] = value
        return
    if kind == "edit":
        state.update(page="Simulasi", draft=state["active"]["row"].copy())
    elif kind == "reset" or (kind == "preset" and type(value) is int and value in (0, 1)):
        index = 0 if kind == "reset" else value
        preset = state["presets"][index]
        state.update(active=preset, selected=index, draft=preset["row"].copy())
    elif kind == "submit":
        if not valid_row(value, bundle):
            state["error"] = ("Lengkapi 23 fitur dengan angka dan kode yang tersedia. "
                              "Limit dan usia harus positif. Pembayaran tidak boleh negatif.")
            return
        row = {key: value[key] for key in bundle["features"]}
        try:
            manual = result(bundle, row, "Data manual")
        except (ValueError, TypeError, OverflowError):
            state["error"] = "Prediksi gagal. Periksa angka dan kode kategori."
            return
        state.update(active=manual, selected=None, page="Ringkasan", draft=row.copy())
    else:
        return
    # Navigation and sidebar events must not overwrite edits in progress.
    state["revision"] += 1


def read_report(filename, label, metrics):
    path = ROOT / "reports" / filename
    try:
        with path.open(encoding="utf-8-sig", newline="") as file:
            rows = list(csv.DictReader(file))
        if len({row[label] for row in rows}) != len(rows):
            return []
        for row in rows:
            if not row[label] or not all(isfinite(float(row[m])) for m in metrics):
                return []
        return rows
    except (OSError, csv.Error, KeyError, TypeError, ValueError):
        return []


def reports():
    rows = read_report("hasil_uji.csv", "model",
                       ("threshold", "accuracy", "precision", "recall", "F1", "ROC_AUC"))
    by_name = {r["model"]: r for r in rows}
    models = [dict(by_name[key], title=title, six="_6bln" in key)
              for key, title in MODELS.items() if key in by_name]
    validation = read_report("tuning_validasi.csv", "kandidat", ("F1", "threshold", "ROC_AUC", "recall"))
    factors = read_report("feature_importance.csv", "fitur", ("rata_rata", "simpangan"))
    return {
        "models": models,
        "factors": sorted(factors, key=lambda r: float(r["rata_rata"]), reverse=True),
        "validation": sorted(validation, key=lambda r: float(r["F1"]), reverse=True),
    }
