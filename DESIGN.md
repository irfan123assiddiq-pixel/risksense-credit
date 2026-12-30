# RiskSense Credit — Midnight Particle V2

## Acuan utama
Buka docs/design/v2.png pada 1586 × 992 CSS px, zoom 100%, DPR 1. Gunakan sebagai pembanding visual, jangan dirender sebagai halaman. Tampilan awal Ringkasan, skenario Pembayaran rutin. Pertahankan label singkat dalam bahasa Indonesia, data asli dan keterbacaan meskipun gambar acuan memiliki artefak teks. Jangan menambah navbar atas, tombol Simulasi baru, hero pemasaran, avatar atau statistik karangan.

## Peta desktop
Ukuran di bawah berupa target pada viewport acuan. Gunakan grid responsif dan batas minimum intrinsik, jangan menempatkan seluruh UI dengan posisi absolut.

| Area | Target pada 1586 × 992 |
|---|---|
| Sidebar | x 0–280, garis kanan 1 px, logo di kiri atas, tombol lipat 34 px di kanan, status model di dasar |
| Tengah | x 281–1055, padding horizontal 24 px, judul Risiko kartu kredit di y 28 |
| Panel utama | x 305–1030, y 91–498, bingkai cyan 1 px, label SIMULASI rata sudut kiri atas |
| Kartu partikel | bagian kiri sekitar 52%, chip di kiri tengah, sumbu panjang menanjak ke kanan, keterangan Geser untuk memutar |
| Hasil | kanan, nama skenario, Skor model dan Ambang berdampingan, teks Prediksi, empat desimal lokal |
| Footer panel | tinggi 48 px, Ubah data dengan panah, nama model di kanan |
| Dua preset | y 521–636, lebar sama, sela 20 px, mini gelombang, label, nilai, chevron |
| Perbandingan model | mulai y 672, tiga baris model 6 bulan, kolom Model, F1, ROC-AUC, Recall |
| Detail kanan | mulai x 1055, garis kiri, padding 32 px, Riwayat tagihan, grafik enam titik, Tagihan terakhir, Data simulasi |

## Tampilan
- Dasar #0B0C10, permukaan #101116, garis #303239, teks #F1F3F6 dan #B6BBC5. Cyan #19E4EB untuk fokus, skor dan pilihan, lime #C5F83C hanya penanda terbaru, coral #FF897B untuk kelas 1. Uji kontras. Sudut 0–4 px kecuali kontrol kecil. Cahaya lokal tipis di kartu, tanpa bayangan tebal.
- Sans geometris ringan 300–400, misalnya Inter atau sistem. Judul 32–36, subjudul 22–24, navigasi 17–19, isi 15–17, angka utama 40–46. Angka tabel tabular dan label teknis monospace 13–16. Ikon outline konsisten. Hindari dekorasi berulang, emoji dan pil status besar.
- Sidebar berurutan Ringkasan, Simulasi, Evaluasi, Faktor Model. Aktif ditandai garis cyan 4 px, teks dan dasar teal samar. Lipat ke rail ikon 68–72 px, tombol buka tetap terlihat, tooltip, aria-label, aria-expanded dan fokus keyboard. Ingat pilihan dalam sesi. Status aktif hanya jika model berhasil dimuat.
- Lebar 1280 ke atas gunakan tiga area, sidebar sekitar 18% hingga 280 px. Pada 1024 gunakan rail, pindahkan detail ke bawah jika kolom sesak. Di bawah 768 gunakan drawer tertutup, kendali buka, Escape dan fokus kembali. Panel dan preset ditumpuk. Prioritaskan hasil dan kontrol. Tidak boleh ada scroll horizontal halaman. Pastikan tabel bisa digulir sendiri, teks tidak terpotong dan sentuhan minimal 44 px pada ponsel.

## Fungsi
- Kedua preset berasal dari sample dan predict. Semua angka, grafik dan detail berganti bersama. Preset menampilkan skor masing-masing. Ubah data membuka Simulasi dengan salinan data aktif. Reset mengembalikan contoh rutin. Jangan menampilkan hasil lama sebagai hasil input baru.
- Simulasi memuat lima atribut profil dan enam bulan status, tagihan dan pembayaran dalam NT$. Gunakan kunci asli. September 2005 PAY_0, lalu Agustus hingga April PAY_2 sampai PAY_6, BILL_AMT1…6 dan PAY_AMT1…6. Pertahankan kode kategori dan tagihan negatif yang valid. Validasi angka hingga dan lengkap. Grafik diurutkan April ke September, garis halus tipis, titik kotak terakhir lime. Hitung risiko dengan threshold penuh. Hasil adalah skor model 0–1, bukan persentase terkalibrasi. Tampilkan batasan simulasi akademik.
- Evaluasi membaca hasil_uji.csv dan tuning_validasi.csv, tampilkan lima eksperimen serta alasan K07 dipilih lewat F1 validasi. Faktor Model menggunakan feature_importance.csv dan menjelaskan permutasi global, bukan penyebab individual. Pesan error yang jelas jika berkas tidak tersedia.

## Gerak dan kinerja
- Hanya kartu utama memakai efek kompleks. Satu canvas lokal berukuran sesuai wadah. Bentuk kartu 3D rasio 1,59, tepi membulat dari titik cyan-putih, chip bergaris, serat melengkung keluar dari chip dan 1–2 orbit tipis. Sisakan ruang gelap. Gunakan Three.js Points dengan BufferGeometry dan material bersama atau proyeksi Canvas 2D ringan. Hindari objek per partikel, bloom penuh, tekstur besar dan filter blur layar penuh.
- Idle melayang sekitar 3 px. Hover miring maksimum 6°. Drag dengan pointer capture, yaw horizontal dan pitch terbatas ±30°, lepas kembali dengan pegas teredam dalam 500–800 ms. Tangani pointercancel, lostpointercapture, resize dan sentuhan. Jangan blokir scroll vertikal ponsel. Sediakan reset dengan keyboard. Perubahan skenario menyebarkan titik singkat lalu membentuk ulang dalam 450–650 ms, tidak berkedip. Skor akhir langsung tersedia bagi pembaca layar.
- Satu requestAnimationFrame untuk kartu, waktu berbasis delta dibatasi setelah resume. Mulai 1500 titik desktop atau 500 ponsel, batas 3000/1000. Batasi DPR 1,5 desktop dan 1 ponsel. Target 60 FPS saat interaksi, batasi 24 FPS idle. Saat rata-rata frame aktif melebihi 22 ms selama 2 detik, kurangi titik sekitar 25% dan DPR bertahap. Jangan ukur idle sebagai beban. Beri jeda sebelum naik kualitas. Gunakan buffer ulang, tanpa alokasi besar per frame.
- Tidak ada rerun Streamlit, panggilan predict atau pengiriman state ke Python selama hover, drag dan animasi. Hentikan loop saat dokumen tersembunyi atau canvas di luar viewport. Bersihkan listener, observer, RAF, geometry, material dan renderer saat unmount. Jika WebGL gagal, tampilkan SVG kartu statis. prefers-reduced-motion mematikan gerak otomatis, orbit dan transisi, pertahankan fungsi utama.
- Mini gelombang berupa SVG ringan statis dengan gerak singkat saat hover. Transisi menu 180–250 ms, hindari animasi layout berat. Grafik hanya dianimasikan saat data berubah. Jangan membuat loop tambahan per elemen.

Untuk sidebar terlipat lihat docs/design/v2-rail.png. Gunakan hanya untuk proporsi rail dan ekspansi area tengah. Teks, ikon, data dan aksesibilitas mengikuti spesifikasi utama.
