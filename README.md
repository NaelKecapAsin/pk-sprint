# PK Sprint

Latihan penalaran kuantitatif bergaya UTBK: 10 soal dalam 10 menit. Soal dibuat otomatis oleh program, jadi tidak pernah habis dan tidak menyalin soal asli.

**Main:**  https://naelkecapasin.github.io/pk-sprint/

## Menjalankan
Buka `index.html` di browser, atau jalankan `python -m http.server 8000`. Tes generator soal: `node tests.js`.

## Konsep teknis dan matematika
- **Pengacak berbenih (mulberry32):** seed yang sama menghasilkan soal yang sama. Ini dasar untuk Tantangan Harian di fase berikutnya.
- **Perbandingan tanpa desimal:** pecahan dibandingkan dengan perkalian silang (a/b dan c/d dibandingkan lewat a×d dan c×b) agar tidak terkena galat bilangan desimal.
- **Pengecoh bermakna:** jawaban salah dibuat dari kesalahan umum, misalnya menjumlahkan dua diskon secara langsung.
- **Pembahasan otomatis:** tiap soal membawa penjelasan hasil perhitungannya sendiri.

## Tampilan
<img width="950" height="532" alt="image" src="https://github.com/user-attachments/assets/4a182ef3-8356-49d5-a36d-c9e143c1fc45" />

## Rencana
- [x] Fase 1: sprint 10 soal, 3 jenis soal, timer, skor, tinjauan jawaban
- [x] Fase 2: latihan per topik, level kesulitan, pembahasan lebih rinci
- [x] Fase 3: Tantangan Harian, streak, bagikan hasil
- [x] Fase 4: tes lebih lengkap, GIF demo, rilis

Catatan: format UTBK-SNBT dapat berubah. Rujukan resmi ada di situs SNPMB.

## Lisensi
MIT
