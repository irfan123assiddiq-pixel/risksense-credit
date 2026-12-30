import pandas as pd
import streamlit as st
from prediction import ROOT, load_bundle, sample, predict

st.set_page_config(page_title="RiskSense Credit", page_icon="📊")
bundle = st.cache_resource(load_bundle)()
st.caption("RISKSENSE CREDIT  /  DEMO UAP")
st.title("Simulasi risiko gagal bayar")
st.write("Bandingkan dua riwayat pembayaran fiktif selama enam bulan. Profil dan tagihan keduanya sama.")
scenario = st.radio("Riwayat pembayaran", ["Pembayaran rutin", "Dua pembayaran terakhir terlewat"])
row = sample(scenario.startswith("Dua"))
score, label = predict(bundle, row)
a, b = st.columns(2)
a.metric("Skor model", f"{score:.4f}")
b.metric("Ambang klasifikasi", f"{bundle['threshold']:.4f}")
st.info("Prediksi kelas 1 · Gagal bayar" if label else "Prediksi kelas 0 · Tidak gagal bayar")
st.caption("Skor belum dikalibrasi. Simulasi akademik ini tidak digunakan untuk keputusan kredit.")
with st.expander("Lihat 23 fitur masukan"):
    st.dataframe(pd.DataFrame([row]).T.rename(columns={0:"Nilai"}))
st.subheader("Hasil pengujian")
st.caption("Model aktif · " + bundle["name"])
st.dataframe(pd.read_csv(ROOT / "reports" / "hasil_uji.csv").set_index("model").round(4))
