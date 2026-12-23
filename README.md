# Awai Consulting — Website

Versi lokal dari desain ulang website Awai Consulting. HTML, CSS, dan JavaScript biasa (tanpa framework, tanpa build step).

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
cd awai-consulting
python3 -m http.server 8080
# lalu buka http://localhost:8080
```

## Struktur

```
awai-consulting/
├── index.html            # Seluruh halaman (one-page)
├── contact.php           # Handler form kontak (kirim ke email, butuh PHP)
├── 404.html              # Halaman error (pakai path absolut, untuk root domain)
├── robots.txt
├── sitemap.xml
├── studi-kasus/          # Versi HTML studi kasus (+ sumber desain PDF)
├── README.md
└── assets/
    ├── case-studies/    # PDF studi kasus (Bimbel Khalifah, Forum Bangun Aceh)
    ├── images/portfolio/# Screenshot proyek untuk kartu portofolio
    ├── css/style.css     # Semua styling
    ├── js/i18n.js        # Kamus & logika bahasa ID/EN
    ├── js/main.js        # Interaksi: tema, filter, slider, modal, form
    └── favicon.svg
```

## Yang interaktif

- Selector bahasa Indonesia/Inggris (tersimpan di browser; otomatis Indonesia bila dikunjungi dari Indonesia berdasarkan zona waktu, selain itu Inggris)
- Toggle tema terang/gelap (tersimpan di browser)
- Menu mobile + scrollspy navigasi
- Animasi muncul saat scroll, angka statistik, dan kata berputar di hero
- Efek tilt pada mockup dan spotlight pada kartu layanan
- Garis progres pada tahapan proses kerja
- Filter portofolio + modal detail setiap proyek
- Studi Kasus dengan penampil PDF di dalam modal
- Slider testimoni (otomatis, tombol, dot, dan swipe)
- Accordion FAQ
- Form kontak dengan validasi dan pengiriman ke email lewat `contact.php`

## Kustomisasi cepat

- Warna & tema: variabel di bagian `:root` dan `[data-theme="dark"]` pada `assets/css/style.css`
- Konten: langsung edit `index.html`
- Terjemahan Inggris: kamus `EN` di `assets/js/i18n.js` (teks Indonesia tetap di HTML)
- Data proyek (modal portofolio): objek `projects` dan `projectEn` di `assets/js/main.js`

## Form kontak (PHP)

Form mengirim POST ke `contact.php`, jadi hosting harus mendukung PHP. Atur di bagian atas file:

- `$RECIPIENT` - email penerima (saat ini `firdauskoder@gmail.com`)
- `$FROM_EMAIL` - alamat pengirim, sebaiknya di domain kamu (mis. `no-reply@awaiconsulting.id`) agar tidak dianggap spam

Catatan: `mail()` bisa masuk folder spam. Untuk pengiriman yang andal, gunakan SMTP (mis. PHPMailer) atau layanan email transaksional.

## Deploy

Halaman utama statis, tetapi form kontak butuh PHP. Unggah isi folder ini ke hosting ber-PHP (mis. cPanel), atau jalankan `python3 -m http.server` untuk melihat tampilan tanpa form aktif. Untuk Netlify/Vercel/GitHub Pages (tanpa PHP), form perlu layanan form eksternal.
