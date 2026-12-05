# Catatan Perubahan Sanitary Landing Page

Catatan ini merangkum revisi hingga **5 Desember 2026** berdasarkan riwayat chat, `git status --short`, `git diff`, `git diff --cached`, riwayat commit, dan pemeriksaan file baru. Hasil pengujian di bawah berasal dari uji Edge yang tercatat selama revisi. Pengujian mobile menggunakan emulasi layar dan sentuhan di Edge.

## Cakupan dan status Git

- Commit dasar `630a3b8` dibuat pada 4 Desember 2026 dengan pesan `first commit and full prototype`. Riwayat yang diperiksa hanya memuat commit tersebut.
- Saat diperiksa, perubahan revisi ada di working tree. `git diff --cached` kosong. Sepuluh file terlacak berubah dan empat aset ikon sosial baru berstatus *untracked*.
- Delapan halaman dalam cakupan adalah [Home](index.html), [Shop](shop.html), [Collections](collections.html), [Sale](sale.html), [Rooms](rooms.html), [About Us](about.html), [Inspiration](inspiration.html), dan [Contact Us](contact.html). Gaya dan interaksi bersama ada di [styles.css](assets/css/styles.css) dan [prototype.js](assets/js/prototype.js).

## 1. Navbar desktop

- Menu utama di delapan halaman berurutan **Home → Shop → Collections → Sale → About Us → Contact Us**. Shop dan Collections menampilkan chevron sebagai penanda visual dropdown.
- Garis bawah tipis mengikuti lebar label aktif. Saat tautan desktop dipilih, garis meluncur ke label tujuan selama **220 ms** dengan `ease-in-out` sebelum halaman berganti. Animasi mengikuti pengaturan Kurangi Gerakan.
- Spasi desktop kembali mengikuti lebar alami label, dengan `gap: clamp(2px, 1vw, 14px)` dan padding horizontal **9 px**. Latar hover menu memakai krem. Latar Sale memakai oranye dengan ukuran sesuai label dan padding, sekitar **49 × 44 px** pada pengujian.

Perubahan menyentuh delapan halaman HTML, [styles.css](assets/css/styles.css), dan [prototype.js](assets/js/prototype.js).

Uji Edge memeriksa menu di delapan halaman, perpindahan garis saat memilih tautan, klik beruntun, tombol Kembali, dan mode Kurangi Gerakan. Pada viewport **1440 × 900 px** dengan zoom yang sama, rentang deret menu berkurang dari **688 px** menjadi **523 px**. Ukuran hover Sale diuji pada lebar **1440 px** dan **961 px**.

**Perlu verifikasi** untuk pemicu animasi garis saat hover tanpa memilih item. Checklist menyebut perpindahan garis saat hover. Kode saat ini memindahkan garis melalui event `click`. Isi submenu Shop dan Collections juga masih menunggu materi.

## 2. Navbar saat scroll dan di mobile

- Navbar menempel di atas saat halaman digulir turun maupun naik. Bar pengumuman ikut tergulir. Jarak gulir untuk tautan bagian halaman disesuaikan dengan tinggi navbar agar bagian tujuan terlihat.
- Hingga breakpoint **60em**, panel hamburger tampil satu kolom, selebar **250 px** jika ruangnya cukup, dan diposisikan di bawah tombol dalam batas layar.
- Garis bawah menu aktif mengikuti lebar teks. Latar oranye Sale mengisi seluruh baris, dengan ukuran yang sama seperti item lain di panel. Seluruh baris tetap bisa diketuk.

Perubahan menyentuh header di delapan halaman HTML dan tata letak di [styles.css](assets/css/styles.css). Interaksi menu hamburger menggunakan [prototype.js](assets/js/prototype.js).

Uji gulir turun dan naik dilakukan di delapan halaman pada **1440 × 900 px** dan **390 × 844 px**. Panel juga diuji pada **375 × 667 px** dan **644 × 480 px**, termasuk saat dibuka setelah gulir, saat tautan diketuk dari tepi baris, dan saat ditutup dengan Esc.

## 3. Hover card bergambar

- Gambar membesar **5%** di dalam bingkai. Card beserta teksnya terangkat **4 px** dan mendapat bayangan lembut. Transisi masuk dan keluar memakai **220 ms** dengan `ease-in-out`.
- Seluruh pembungkus card memicu efek, termasuk gambar, judul, harga, deskripsi, dan CTA. Efek terus aktif saat kursor berpindah di dalam card. Card dan gambar kembali ke posisi awal saat kursor keluar dari pembungkus.

Perubahan menyentuh markup card di delapan halaman HTML, bingkai gambar dan transisi di [styles.css](assets/css/styles.css), serta pemicu hover di [prototype.js](assets/js/prototype.js).

| Halaman | Card bergambar yang diuji |
| --- | --- |
| Home | 5 kategori, 4 produk pilihan, dan 1 editorial Waffle Weave |
| Shop | 9 produk katalog |
| Collections | 4 koleksi |
| Sale | 6 produk promosi |
| Rooms | 3 panduan ruangan, termasuk susunan gambar terbalik |
| About Us | 1 artikel pendekatan dan 3 tekstur |
| Inspiration | 1 cerita kamar tidur dan 2 panduan |
| Contact Us | 1 peta studio |

Di Edge desktop **1440 × 900 px**, uji pada **40 card** mencakup masuk langsung ke teks atau CTA, berpindah dari gambar ke teks dan tombol, keluar dari card, serta berpindah ke card sebelah pada grup yang memiliki beberapa card. Zoom dan posisi card tidak memulai ulang saat kursor berpindah di dalam pembungkus, dan susunan di sekitarnya tetap stabil. Tepi bawah card dan perpindahan cepat antarcard juga diuji.

## 4. Tombol CTA

- Saat hover, CTA bergaya tombol dan tombol tambah ke keranjang terangkat **4 px**. Tautan aksi berupa teks terangkat **2 px**. Bayangan menguat saat hover.
- Saat ditahan, tombol turun **1 px**, mengecil ke **97%**, dan bayangannya meredup. Efek tekan memakai **90 ms**. Hover dan pelepasan memakai **220 ms** dengan `ease-in-out`. Area hover di tepi bawah mengikuti tinggi gerakan tombol.
- CTA di dalam card bergerak mandiri. Card tetap terangkat dan gambarnya tetap membesar saat kursor menuju, menekan, dan melepas CTA. Keadaan tekan dibersihkan saat pointer dilepas atau ketukan dibatalkan.

Perubahan menggunakan kelas CTA yang sudah ada di halaman. Gaya diatur di [styles.css](assets/css/styles.css) dan keadaan tekan di [prototype.js](assets/js/prototype.js).

Uji Edge desktop mencakup hover, tekan, dan lepas pada **33 CTA** di delapan halaman. Uji sentuh **375 × 667 px** mencakup tautan hero, tautan aksi teks, tombol tambah ke keranjang, CTA dalam card ruangan, dan tombol formulir. Pembatalan tap, opsi Kurangi Gerakan, navigasi tombol Shop, dan kenaikan jumlah item keranjang juga teruji.

## 5. Footer

- Footer desktop memakai empat kolom yang sejajar, dengan jarak **8 px** di antara item menu. Di mobile, blok merek berada di baris sendiri. Kelompok tautan disusun dalam tiga kolom di layar menengah dan dua kolom di layar sempit, dengan Customer Care di baris tersendiri.
- Daftar menu mengikuti isi asli masing-masing halaman. **All Products** menuju Shop, kategori di footer Home membuka filter produk terkait, **Contact** menuju Contact Us, **Our Materials** menuju bagian material di About Us, dan **Shipping Info** menuju ringkasan gratis ongkir di Home.
- Baris sosial memuat ikon statis Instagram, Facebook, TikTok, dan Email. URL akun dan alamat email untuk ikon footer masih menunggu konfirmasi.

Perubahan menyentuh footer di delapan halaman HTML, penanda `#shipping-info` di [index.html](index.html), [styles.css](assets/css/styles.css), serta aset [Instagram](assets/brand/social-instagram.svg), [Facebook](assets/brand/social-facebook.svg), [TikTok](assets/brand/social-tiktok.svg), dan [Email](assets/brand/social-email.svg).

Uji Edge memeriksa kolom dan baris ikon di delapan halaman pada lebar **1440, 644, 375, dan 320 px**. Sebanyak **13 tujuan internal unik** diuji, termasuk halaman, filter kategori, dan bagian yang dituju melalui anchor.

**Perlu verifikasi** untuk tujuan **Sustainability**, **Track Order**, **Returns & Exchanges**, **FAQs**, dan **Privacy Policy**. Kelimanya tampil sebagai teks biasa karena belum ada halaman atau bagian yang sesuai. Tujuan keempat ikon sosial juga belum bisa diuji sebelum URL akun dan alamat email tersedia.

## 6. Filter dan pengurutan All products di Shop

- Latar filter kategori menggelap saat hover dan kembali dengan transisi **220 ms** `ease-in-out`. Saat ditahan, tombol mengecil ke **98%**. Latar hijau dan `aria-pressed` menunjukkan kategori terpilih.
- Panel **Sort by** mengikuti lebar kontrol. Tiga baris **Featured**, **Price · low to high**, dan **Price · high to low** mempunyai tinggi minimum **44 px**, padding seragam, serta transisi hover yang sama. Opsi terpilih ditandai dengan centang dan warna latar. Panel dapat membuka ke atas saat ruang di bawah sempit.
- Tombol panah dan Home/End memindahkan fokus. Enter atau Spasi memilih opsi, sedangkan Esc menutup panel dan mengembalikan fokus. Pilihan diteruskan ke `<select>` sebagai sumber urutan katalog agar tetap bisa dipakai bersama filter kategori.

Perubahan menyentuh [shop.html](shop.html), [styles.css](assets/css/styles.css), dan [prototype.js](assets/js/prototype.js).

Di Edge desktop, **Towels** tetap terpilih saat harga diurutkan **$12 → $24 → $32 → $52** dan sebaliknya. Hover masuk dan keluar, pemilihan dengan keyboard, serta penutupan lewat Tab, Esc, dan klik di luar panel diuji. Di emulasi mobile **375 × 667 px**, efek tekan filter, pemilihan opsi urut lewat sentuhan, dan posisi panel saat ruang di bawah sempit juga lulus pengujian.

**Perlu verifikasi** untuk tampilan kontrol Sort by dengan JavaScript dimatikan. Markup `<select>` bawaan tersedia dan uji yang tercatat memakai kontrol yang sudah ditingkatkan oleh JavaScript.
