# RiskSense Credit

Proyek UAP klasifikasi gagal bayar kartu kredit. Baca DESIGN.md sebelum mengubah UI. Untuk pekerjaan UI gunakan skill risksense-ui. Gunakan bahasa Indonesia yang mudah dipresentasikan.

## Batas implementasi
- Pertahankan Streamlit, prediction.py dan model hasil pelatihan. Periksa struktur repo aktual terlebih dahulu. Gunakan interpreter .venv312/Scripts/python.exe di Windows atau environment proyek yang aktif di platform lain.
- Pertahankan preprocessing, 23 fitur, urutan, kelas positif dan threshold dari bundle. Jangan melatih ulang, mengubah artefak, atau membuat metrik. Baca reports/*.csv. Bedakan angka validasi dan uji. Gunakan skor tanpa pembulatan untuk klasifikasi.
- Gunakan data sintetis untuk demo. Jangan simpan data nasabah, token, kredensial atau log berisi input. Hindari dependensi baru kecuali diperlukan dan dokumentasikan alasannya.
- Jangan menyalin UI, kode atau branding pihak lain. Patuhi aturan praktikum dan jelaskan perubahan agar mahasiswa dapat mempertanggungjawabkannya.

## Verifikasi
- Jalankan python -m pip check dan python prediction.py. Dua contoh asli seharusnya menghasilkan 0.1043 kelas 0 dan 0.4931 kelas 1. Periksa penyebab jika berbeda.
- Jalankan tes yang relevan termasuk Streamlit AppTest. Cek formulir, reset, navigasi dan tampilan browser sesuai DESIGN.md. Laporkan tes yang belum dapat dijalankan.
- Ringkas file yang berubah, hasil tes, keterbatasan dan tiga hal yang perlu dipahami untuk demo.

## Git
- Periksa git status --short --branch dan git remote -v sebelum mengedit. Pertahankan perubahan pengguna. Jangan menghapus atau menimpa pekerjaan yang tidak terkait.
- Commit, push dan buat PR hanya jika diminta untuk tugas tersebut. Hanya ke branch fitur yang ditentukan. Jangan push langsung ke main, force-push, merge, mengganti identitas Git atau melewati proteksi repo.
- Stage path spesifik. Periksa git diff --cached --stat dan git diff --cached --check. Hindari .venv*, .env*, secrets.toml, cache, ZIP dan data mentah. Jangan push bila tes wajib gagal.

## Midnight Particle V2
- Untuk UI baca DESIGN.md, .agents/skills/risksense-ui/SKILL.md dan lihat docs/design/v2.png dengan viewer gambar. Gambar utama menentukan gaya. Jika tidak dapat melihatnya, sebutkan keterbatasan. Gambar adalah acuan saja, dilarang menjadikannya latar halaman atau kontrol palsu. Abaikan pedoman tema terang versi lama.
- Pertahankan perintah python -m streamlit run app.py. Gunakan Streamlit sebagai sumber state dan inferensi, komponen frontend lokal untuk animasi. Jangan menambah server Node produksi. Jika memakai bundler, dokumentasikan build reproducible dan pastikan aset tersedia saat deploy. Hindari CDN runtime, eval, manipulasi window.parent, dan injeksi HTML dari input mentah.
- Pertahankan API load_bundle(), sample(late), predict(bundle,row) bila tersedia. Periksa models/info.json, prep.joblib dan xgb.ubj. Muat artefak proyek tepercaya sekali melalui st.cache_resource. State skenario, draft, hasil dan navigasi per sesi. Jangan cache input pengguna secara global.
- Jalankan hanya tahap yang diminta. Perbaiki kegagalan terkait sebelum lanjut. Prompts di PROMPTS.md merupakan contoh, bukan otorisasi menjalankan Git. Jangan ubah instruksi untuk melewati tes.
- Untuk perubahan visual, gunakan Playwright pada localhost bila tersedia. Bedakan bukti screenshot, tes perilaku dan hasil pengukuran. Simpan hasil sementara di luar git. Cantumkan browser, viewport, waktu sampling dan status akselerasi jika diketahui. Jangan menjanjikan FPS dari review kode.
