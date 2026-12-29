# Awai Consulting — Website

Versi lokal dari desain ulang website Awai Consulting. HTML, CSS, dan JavaScript biasa (tanpa framework, tanpa build step).

## Menjalankan

Jalankan lewat server HTTP lokal (disarankan, dan wajib untuk menguji `contact.php`):

```bash
cd awai-consulting
php -S localhost:8080
# atau tanpa PHP (form kontak tidak aktif):
# python3 -m http.server 8080
# lalu buka http://localhost:8080
```

Header dan footer sudah ditulis langsung (inline) di dalam HTML semua halaman, jadi tampilan dasar tetap terlihat walau file dibuka langsung.

## Struktur

```
awai-consulting/
├── index.html            # Halaman utama (one-page, header & footer inline)
├── contact.php           # Handler form kontak (kirim ke email, butuh PHP)
├── captcha.php           # CAPTCHA soal hitung untuk form kontak
├── 404.html              # Halaman error (noindex, path absolut untuk root domain)
├── robots.txt            # Izin crawler + Sitemap (partials tidak diindeks)
├── sitemap.xml           # URL homepage + 3 halaman studi kasus
├── llms.txt              # Ringkasan terstruktur untuk mesin AI & agen
├── partials/             # Referensi markup header/footer (halaman memakai versi inline)
├── studi-kasus/          # Halaman HTML studi kasus (Bimbel Khalifah, Forum Bangun Aceh, Pondo POS)
├── README.md
└── assets/
    ├── case-studies/     # PDF studi kasus (id/ & en/, tidak diubah)
    ├── images/og/        # Gambar Open Graph 1200x630 (home + 3 studi kasus)
    ├── images/logo-awai.png # Logo 512x512 transparan untuk Organization schema
    ├── images/portfolio/ # Screenshot proyek untuk kartu portofolio
    ├── css/style.css     # Semua styling situs utama
    ├── js/i18n.js        # Kamus & logika bahasa ID/EN
    ├── js/main.js        # Interaksi: tema, filter, slider, modal, form
    └── favicon.svg
```

## Yang interaktif

- Selector bahasa Indonesia/Inggris (tersimpan di browser; otomatis Indonesia bila dikunjungi dari Indonesia berdasarkan zona waktu, selain itu Inggris)
- Toggle tema terang/gelap (default terang untuk pengunjung pertama; pilihan manual tersimpan di browser)
- Menu mobile + scrollspy navigasi
- Animasi muncul saat scroll, angka statistik, dan kata berputar di hero
- Efek tilt pada mockup dan spotlight pada kartu layanan
- Garis progres pada tahapan proses kerja
- Filter portofolio + modal detail setiap proyek
- Kartu studi kasus membuka halaman HTML di tab baru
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

## SEO & AI SEO (AEO/GEO)

- **Domain kanonis:** `https://awaiconsulting.id/` (tanpa `www`). Dipakai konsisten di `<link rel="canonical">`, `og:url`, `sitemap.xml`, `robots.txt`, JSON-LD, dan `llms.txt`.
- **Structured data:** `Organization` + `WebSite` + `OfferCatalog` di `index.html`, dan `Article` + `BreadcrumbList` di tiap halaman studi kasus. Sengaja **tanpa** `FAQPage` / `HowTo` JSON-LD (Google menghentikan FAQ rich results pada Mei 2026 dan HowTo pada 2023; konten FAQ tetap ditulis lengkap di HTML).
- **Teks penting ada di HTML awal:** navigasi header, tautan footer, tautan kartu studi kasus, angka statistik hero (14+, 6, 4, 2017), dan jawaban FAQ bisa dibaca tanpa JavaScript. Blok inline `index.html` dibuat dari `partials/` — jika mengedit header/footer, perbarui juga blok inline di `index.html` (dan markup header/footer inline di halaman `studi-kasus/*.html` bila menyangkut tautan).
- **Halaman studi kasus:** sudah punya `<meta name="viewport">` + CSS mobile di `case.css` (`@media screen and (max-width: 899px)`), meta description per halaman (`data-en` dipakai `i18n.js` saat bahasa Inggris aktif), canonical, Open Graph, dan gambar `og:image` khusus.
- **`llms.txt`:** membantu mesin AI non-Google dan agen membaca profil, layanan, dan tautan utama. Google tidak menggunakannya untuk peringkat.

### Pengalihan domain di LiteSpeed/Apache (disarankan di hosting)

Saat ini `www` dan non-`www` bisa sama-sama merespons 200. Agar sinyal peringkat dan kutipan AI tidak terpecah, satukan ke domain kanonis non-`www` lewat `.htaccess` di root hosting (letakkan di atas aturan lain, pastikan tidak menimpa `.htaccess` yang sudah ada):

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  # HTTP -> HTTPS
  RewriteCond %{HTTPS} !=on [OR]
  # www -> non-www
  RewriteCond %{HTTP_HOST} ^www\.awaiconsulting\.id$ [NC]
  RewriteRule ^ https://awaiconsulting.id%{REQUEST_URI} [L,R=301]
</IfModule>
```

### Kebijakan bot AI di `robots.txt`

`robots.txt` saat ini memakai satu aturan wildcard (`Allow: /`) sehingga semua bot pencarian AI (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, `bingbot`) **maupun** bot pengumpul data pelatihan (`GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`) diizinkan.

Jika ingin **tetap muncul di jawaban ChatGPT/Perplexity/Gemini** tetapi **memblokir pengambilan data untuk pelatihan model**, blokir hanya bot pelatihan tersebut — jangan blokir `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, atau `bingbot`. (Catatan: `Google-Extended` tidak memengaruhi AI Overviews, tetapi memblokir `Googlebot` akan memengaruhi.)

## Deploy

Halaman utama statis, tetapi form kontak butuh PHP. Unggah isi folder ini ke hosting ber-PHP (mis. cPanel/LiteSpeed), atau jalankan `php -S localhost:8080` untuk menjalankan secara lokal termasuk form. Untuk Netlify/Vercel/GitHub Pages (tanpa PHP), form perlu layanan form eksternal.
