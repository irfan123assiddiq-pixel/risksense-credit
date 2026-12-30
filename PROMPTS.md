# RiskSense Credit • Midnight Particle V2

Kirim isi satu blok per tahap ke chat Codex VS Code, bukan PowerShell. Mulai sesi baru setelah kit terpasang. Gunakan branch feat/ui-dashboard yang sudah memuat aplikasi. Setiap tahap implementasi boleh mengedit dan menguji file terkait. Tidak ada izin publikasi sampai prompt 7 dikirim secara eksplisit.

## 1 — Audit tanpa mengubah kode
```text
Gunakan $risksense-ui. Baca AGENTS.md dan DESIGN.md, buka docs/design/v2.png dan docs/design/v2-rail.png dengan viewer. Pastikan branch aktif feat/ui-dashboard sudah berisi app.py, prediction.py, model portable dan CSV. Periksa git status, versi Streamlit, .venv312, Playwright MCP dan tes prediksi. Jelaskan dengan singkat apa yang terlihat di kedua gambar, pemetaan layout terhadap komponen, batas Streamlit, strategi event, state dan cara menjalankan aplikasi. Jika ada localhost aktif pastikan itu RiskSense sebelum memakainya. Sebutkan hambatan nyata. Jangan edit, install, commit atau push.
```

## 2 — Bangun tampilan utama dan sidebar
```text
Gunakan $risksense-ui. Implementasikan Ringkasan V2 dari kedua PNG di docs/design. Buka gambarnya dulu. Ikuti peta piksel DESIGN.md. Fokus tahap ini pada komposisi, tipografi, garis, warna dan navigasi. Buat sidebar desktop yang melipat menjadi rail dan drawer mobile. Jangan tambahkan navigasi atas. Implementasikan dua preset fungsional, prediksi asli, detail kanan, grafik April–September dan tabel tiga baris aktual. Bekukan kartu dulu sebagai ilustrasi prosedural SVG yang mirip pose acuan, lengkap dengan chip dan serat. Pertahankan fungsi lama. Gunakan komponen HTML yang dapat diakses, tanpa menjadikan mockup sebagai screenshot halaman. Uji Streamlit dan bandingkan screenshot Playwright terbuka dan terlipat pada 1586×992. Perbaiki selisih terbesar. Laporkan batas aktual versus target dan pekerjaan yang tersisa. Jangan commit atau push.
```

## 3 — Kartu partikel interaktif
```text
Gunakan $risksense-ui. Pertahankan layout tahap 2. Fokus hanya pada kartu utama. Buka docs/design/v2.png dan cocokkan bentuk, arah, chip, ruang negatif, orbit dan sebaran titik. Implementasikan geometri partikel 3D prosedural dengan seed stabil, satu canvas lokal, satu render loop dan buffer reusable. Pertahankan SVG untuk fallback. Ikuti anggaran DESIGN.md. Terapkan hover, drag, pointer capture, lepas dengan pegas, reset keyboard dan transisi kelas. Pastikan gerakan tidak memicu Python atau menggulir halaman secara horizontal. Gunakan kualitas adaptif, reduced motion, cleanup saat unmount dan pause offscreen. Uji interaksi langsung, screenshot pose awal dan fallback. Bandingkan dengan mockup. Jangan ubah prediksi, commit atau push.
```

## 4 — Simulasi dan analisis
```text
Gunakan $risksense-ui. Lengkapi Simulasi, Evaluasi dan Faktor Model dengan gaya Ringkasan V2. Ubah data membuka formulir terisi dari skenario aktif. Implementasikan validasi 23 fitur, urutan bulan yang benar, reset, kalkulasi melalui predict dan sinkronisasi ringkasan. Pertahankan hasil terakhir dengan label yang jelas ketika draft berubah. Tampilkan lima eksperimen dari CSV, bedakan validasi dan uji, tampilkan penurunan ROC-AUC akibat permutasi sebagai informasi global. Pastikan pergantian halaman tidak mereset pilihan tanpa alasan. Tambah tes regresi dan jalankan kedua contoh, uji batas threshold, input invalid dan reset. Jangan commit atau push.
```

## 5 — Unslop dan audit visual
```text
Gunakan $risksense-ui. Gunakan Impeccable bila tersedia hanya untuk mengkritisi keterbacaan dan konsistensi. Pertahankan gaya V2. Buka kedua mockup dan screenshot aplikasi secara berdampingan pada pose diam. Audit 1586×992, 1440×900, 1024×768 dan 390×844. Perbaiki selisih posisi, ukuran, garis, saturasi cyan, bentuk kartu, keterbacaan angka, fokus keyboard dan overflow. Hindari badge baru, kartu berlapis, gradient dekoratif, bayangan tebal atau perubahan tema. Simpan screenshot sebelum dan sesudah di luar git. Laporkan perbedaan terukur dan yang belum teratasi. Jangan commit atau push.
```

## 6 — Uji performa dan stabilitas
```text
Gunakan $risksense-ui. Jalankan protokol performa pada SKILL.md dengan gerakan aktif. Ukur idle, drag, pause, 10 siklus navigasi, perubahan ukuran dan skenario. Verifikasi tidak ada rerun Streamlit saat drag. Ukur frame nyata bukan sekadar RAF. Jika melambat, optimalkan bertahap dan bandingkan sebelum/sesudah dengan viewport sama. Hapus instrumentasi sementara. Jalankan pip check, prediction.py, tes aplikasi, pemeriksaan console dan git diff --check. Laporkan lingkungan uji dan bukti. Bila metrik tidak bisa diukur, tulis belum terukur dan cara memeriksanya di laptop. Jangan commit atau push.
```

## 7 — Opsional setelah review pengguna
```text
Saya menyetujui commit dan push perubahan V2 yang sudah direview pada branch feat/ui-dashboard di irfan123assiddiq-pixel/risksense-credit. Periksa origin, branch, git status, staged diff, tes dan file sensitif terlebih dahulu. Jangan sertakan perubahan lain atau artefak pengujian. Pastikan aset yang diperlukan untuk menjalankan aplikasi dari clone bersih tersedia. Jika ada konflik, tes gagal atau target salah, hentikan publikasi dan jelaskan. Commit dengan pesan deskriptif, push branch fitur, lalu buat draft PR ke main melalui gh jika belum ada. Sertakan hasil tes, keterbatasan dan kontribusi AI sesuai aturan praktikum. Jangan merge atau force-push. Laporkan hash, URL PR dan langkah yang belum berhasil.
```
