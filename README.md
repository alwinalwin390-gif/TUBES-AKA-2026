# Quick Sort: Iteratif vs Rekursif (Tugas Besar AKA)

Topik 72. Mengurutkan data statistik pemain FIFA berdasarkan rating, lalu
membandingkan running time Quick Sort versi iteratif (stack eksplisit) dan rekursif.

## Cara jalanin
Buka `index.html` di browser (klik dua kali). Tidak perlu install apa-apa.

## Isi file
- `index.html`  : tampilan utama
- `style.css`   : gaya tampilan
- `sorting.js`  : Quick Sort rekursif, Quick Sort iteratif, pembuat data, pengukur waktu
- `app.js`      : baca input, bikin tabel, gambar grafik, baca CSV

## Fitur
1. Antarmuka utama
2. Pilih algoritma: iteratif / rekursif / keduanya
3. Tentukan ukuran input (misal `10, 100, 1000, 10000`)
4. Tabel perbandingan running time
5. Grafik running time

Tambahan: pilih kondisi data (acak, terurut, terbalik, hampir terurut, terbaik) dan
upload CSV dataset FIFA (pilih kolom angka, misal `overall`).
Kalau tidak upload CSV, data rating dibuat otomatis (40-99).

## Catatan teknis
- Partisi Lomuto, pivot elemen paling kanan.
- Rata-rata O(n log n), kasus terburuk O(n^2) (data sudah terurut).
- Waktu diukur pakai `performance.now()`, diulang beberapa kali untuk n kecil lalu dirata-rata.
- Versi rekursif bisa kena stack overflow di data terurut dengan n besar (sekitar 10000).
  Itu ditangkap dan ditampilkan sebagai "stack overflow" di tabel.
