# WetonKu — Horoskop & Kalender Jawa Modern

Aplikasi web modern **zero-dependency** (HTML5 + CSS3 + ES Modules) untuk menghitung dan menampilkan **Kalender Jawa, Weton, Neptu, Wuku, Hijriah, Pranotomongso, Zodiak, Shio, Perjodohan, Bio Rhythm, dan Kalkulator Primbon**.

Aplikasi ini ditulis ulang sepenuhnya dari nol (*clean-room rewrite*) dengan teks berbahasa Indonesia yang orisinal, terinspirasi oleh fitur klasik perangkat lunak *Ramalan Horoskop Jawa* era Windows desktop (2005), untuk tujuan **edukasi dan pelestarian budaya**.

## Fitur Utama

1. **Analisis Weton & Pribadi**
   - Hari (Saptawara), Pasaran (Pancawara), Weton, Neptu, Wuku & Pawukon (210 hari)
   - Kalender Jawa (Bulan, Tahun, Windu) & Hijriah (tabular astronomis)
   - Pranotomongso, Zodiak, Shio & elemen, Pancasuda, Pangarasan, Rakam
   - Catatan pergantian hari setelah Magrib, salin ringkasan, dan cetak/PDF
2. **Perjodohan & Pencari Jodoh Terbaik**
   - Cek kecocokan pasangan dengan 5 metode (Petung 8 *Pegat–Pesthi*, Petung 5 *Sri–Pati*, Petung 4, Pancasuda, dan Harmoni Pasaran)
   - **Bobot perhitungan dapat diatur** dan disimpan otomatis di `localStorage`
   - Pencari tanggal lahir jodoh terbaik berdasarkan rentang tahun & skor minimal
3. **Kalender Jawa Lengkap**
   - Navigasi cepat `-10T`, `-1T`, `-1B`, Hari Ini, `+1B`, `+1T`, `+10T`, dan lompat ke tanggal
   - Penanda hari tradisi (1 Sura, Galungan, Kuningan) dan **Agenda Lokal** per tanggal
4. **Bio Rhythm (Siklus Kehidupan)**
   - Grafik SVG interaktif 30 hari (±15 hari) untuk **Fisik (23)**, **Emosi (28)**, **Intelektual (33)**, dan **Intuisi (38)**
5. **Kalkulator Primbon & Firasat**
   - Jarak Hari (selisih dua tanggal) & Jangka Hari (termasuk preset selametan Jawa: 3, 7, 40, 100, 354, 708, 1000 hari)
   - Estimasi Persalinan (Hukum Naegele + koreksi siklus haid + perkiraan weton lahir)
   - Petung Kehilangan / Barang Hilang (dengan disclaimer etis)
   - Referensi Firasat Tubuh, Alam, dan Petung Mimpi

## Cara Menjalankan Lokal

Karena menggunakan ES Modules (`<script type="module">`), jalankan melalui server HTTP lokal sederhana:

```bash
# Dengan Node.js (npx)
npx serve .

# Atau dengan Python
python -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub (mis. `wetonku`).
2. Push isi folder ini ke branch `main`:
   ```bash
   git remote add origin https://github.com/USERNAME/wetonku.git
   git branch -M main
   git push -u origin main
   ```
3. Di GitHub, buka **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)`**.
4. Selesai — situs aktif di `https://USERNAME.github.io/wetonku/`.

## Catatan Akurasi & Lisensi

- Referensi weton/wuku terverifikasi terhadap tanggal jangkar sejarah: **17 Agustus 1945 = Jumat Legi, Wuku Manahil** dan **Galungan = Rabu Kliwon, Wuku Dungulan**.
- Kalender Hijriah/Jawa memakai perhitungan tabular (`islamic-civil`) sehingga dapat berbeda ±1 hari dari penetapan resmi Kemenag atau Keraton.
- Seluruh konten ramalan bersifat hiburan dan wawasan tradisi budaya, bukan kepastian ilmiah maupun nasihat medis/hukum.
