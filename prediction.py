from pathlib import Path
import joblib
import pandas as pd

ROOT = Path(__file__).resolve().parent

def load_bundle():
    import json
    from sklearn.pipeline import make_pipeline
    from xgboost import XGBClassifier
    folder = ROOT / "models"
    bundle = json.loads((folder / "info.json").read_text())
    model = XGBClassifier()
    model.load_model(str(folder / "xgb.ubj"))
    bundle["model"] = make_pipeline(joblib.load(folder / "prep.joblib"), model)
    if list(bundle["model"].feature_names_in_) != bundle["features"]:
        raise ValueError("Urutan fitur berbeda dari pipeline.")
    return bundle

def sample(late=False):
    row = dict(LIMIT_BAL=100000, AGE=32, SEX=2, EDUCATION=2, MARRIAGE=1)
    for i in range(1, 7):
        missed = late and i <= 2
        row[f"PAY_{0 if i == 1 else i}"] = 4-i if missed else 0
        row[f"BILL_AMT{i}"] = 32000 - 1000*i
        row[f"PAY_AMT{i}"] = 0 if missed else 3500
    return row

def predict(bundle, row):
    data = pd.DataFrame([row])[bundle["features"]]
    score = float(bundle["model"].predict_proba(data)[0, 1])
    return score, int(score >= bundle["threshold"])

if __name__ == "__main__":
    bundle = load_bundle()
    print(bundle["name"], len(bundle["features"]), "fitur", bundle["threshold"])
    for late in (False, True):
        score, label = predict(bundle, sample(late))
        assert 0 <= score <= 1
        print(f"Skor {score:.4f} | kelas {label}")
