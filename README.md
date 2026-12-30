# RiskSense Credit

[**Buka demo Streamlit**](https://risksense-credit-ckttme33xvkfqvgkappxunz.streamlit.app/) · [Dataset Kaggle](https://www.kaggle.com/datasets/uciml/default-of-credit-card-clients-dataset) · [Kamus data UCI](https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients)

RiskSense memprediksi gagal bayar kartu kredit pada bulan berikutnya. Eksperimen ini menguji apakah riwayat enam bulan meningkatkan kemampuan FNN dan XGBoost dibandingkan riwayat satu bulan.

## Mencoba aplikasi

Buka Ringkasan dan pilih Pembayaran rutin atau Dua pembayaran terlewat. Skor contoh masing-masing 0,1043 dan 0,4931. Pilih Ubah data untuk mencoba profil sintetis lain. Halaman Evaluasi membandingkan eksperimen, sedangkan Faktor Model menunjukkan pentingnya fitur secara global.

## Menjalankan di Windows

Gunakan Python 3.12 dan Git. Jalankan dari PowerShell.

```powershell
git clone https://github.com/irfan123assiddiq-pixel/risksense-credit.git
cd risksense-credit
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe prediction.py
.\.venv\Scripts\python.exe -m unittest discover -s tests
.\.venv\Scripts\python.exe -m streamlit run app.py
```

Buka http://localhost:8501. Aplikasi memuat model dari models/xgb.ubj, preprocessing dari models/prep.joblib dan metadata dari models/info.json. Pelatihan ulang tidak diperlukan untuk menjalankan aplikasi.

## Data dan eksperimen

Dataset Default of Credit Card Clients dari Yeh dan Lien memuat 30.000 nasabah Taiwan dengan 25 kolom. Setelah ID dan target dikeluarkan, tersedia 23 fitur untuk skenario enam bulan. Data mencakup profil nasabah, limit kredit, status pembayaran, tagihan dan pembayaran April–September 2005. Sebanyak 22,12% nasabah gagal bayar.

Untuk mengulangi eksperimen, buka RiskSense_Credit_UAP.ipynb di Google Colab, jalankan seluruh sel dan unggah UCI_Credit_Card.csv saat diminta. Data dibagi secara stratifikasi menjadi 21.000 data latih, 4.500 validasi dan 4.500 uji dengan seed 42.

FNN menggunakan dua lapisan tersembunyi berisi 64 dan 32 neuron, standardisasi fitur numerik dan early stopping. XGBoost menggabungkan pohon keputusan secara bertahap. Kedua model menggunakan one-hot encoding untuk fitur kategoris. Pemilihan ambang dilakukan pada data validasi berdasarkan F1 kelas gagal bayar.

## Hasil pengujian

| Model | Akurasi | Precision | Recall | F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| FNN 1 bulan | 78,36% | 51,08% | 52,41% | 51,73% | 0,7576 |
| XGBoost 1 bulan | 77,09% | 48,50% | 56,93% | 52,38% | 0,7673 |
| FNN 6 bulan | 79,93% | 55,06% | 50,80% | 52,85% | 0,7728 |
| XGBoost 6 bulan | 77,62% | 49,55% | 61,14% | 54,74% | 0,7819 |
| XGBoost 6 bulan K07 | 77,53% | 49,39% | 61,04% | 54,60% | 0,7809 |

Riwayat enam bulan meningkatkan F1 dan ROC-AUC kedua algoritma. Selalu memprediksi tidak gagal bayar menghasilkan akurasi uji 77,87% tetapi recall kelas positif nol. Karena itu, eksperimen memakai F1 untuk menyeimbangkan precision dan recall.

Dari 12 konfigurasi tambahan, K07 terpilih dengan 300 pohon, kedalaman maksimum 3 dan laju pembelajaran 0,03. F1 validasi naik dari 54,09% menjadi 54,66%, sementara F1 uji turun dari 54,74% menjadi 54,60%. Tuning belum menunjukkan peningkatan konsisten. Pemilihan tetap mengikuti validasi. Data uji telah dilihat pada tahap awal sehingga evaluasi lanjutan bersifat eksploratif.

Pada ambang sekitar 0,2395, K07 mendeteksi 608 dari 996 kasus, melewatkan 388 kasus dan menghasilkan 623 alarm keliru. Permutasi fitur menunjukkan PAY_0, LIMIT_BAL dan PAY_AMT2 paling berpengaruh terhadap ROC-AUC validasi. Hasil ini tidak menunjukkan hubungan sebab akibat.

## Batas penggunaan

Simulasi akademik menggunakan data historis. Skor belum dikalibrasi sebagai probabilitas. Gunakan data fiktif. Aplikasi tidak ditujukan untuk keputusan kredit nyata.

## Pengembangan

AI digunakan sebagai alat bantu pengembangan kode, desain dan dokumentasi. Hasil eksperimen dapat diperiksa pada notebook dan tabel di folder reports.
