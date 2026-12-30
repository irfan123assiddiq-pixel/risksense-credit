import streamlit as st

from dashboard import HISTORY, apply_action, category_codes, initial_state, reports
from prediction import ROOT, load_bundle

st.set_page_config(page_title="RiskSense Credit", layout="wide", initial_sidebar_state="collapsed")
assets = ROOT / "ui"


def read(name):
    return (assets / name).read_text(encoding="utf-8")


@st.cache_resource
def model():
    return load_bundle()


try:
    bundle = model()
    if "credit" not in st.session_state:
        st.session_state.credit = initial_state(bundle)
except Exception:
    st.error("Model gagal dimuat. Periksa info.json, prep.joblib dan xgb.ubj di folder models.")
    st.stop()


def handle_action():
    apply_action(st.session_state.credit, st.session_state.dashboard.action, bundle)


# Only the host margins and theme are outside the component's shadow root.
st.html(assets / "host.css")
dashboard = st.components.v2.component(
    "risksense_overview",
    html=read("dashboard.html"),
    css=read("dashboard.css"),
    js="\n".join(read(name) for name in ("art.js", "card.js", "dashboard.js")),
    isolate_styles=True,
)
dashboard(
    key="dashboard",
    data={**st.session_state.credit, **reports(), "threshold": bundle["threshold"],
          "name": bundle["name"], "features": bundle["features"],
          "history": HISTORY, "codes": category_codes(bundle)},
    on_action_change=handle_action,
)
