# Sanitary Layout · HTML Prototype

Buka `index.html` di browser untuk memulai. Delapan halaman saling terhubung dan semua aset yang dibutuhkan tersedia di folder ini.

| Lokasi | Isi |
| --- | --- |
| `index.html`, `shop.html`, `collections.html`, `rooms.html` | Beranda, katalog, koleksi, dan panduan ruangan |
| `about.html`, `inspiration.html`, `sale.html`, `contact.html` | Profil H&C, inspirasi, penawaran, dan kontak |
| `assets/css/` dan `assets/js/` | Gaya dan interaksi bersama |
| `assets/brand/`, `assets/images/`, `assets/maps/` | Logo, foto WebP, dan peta dari desain FigCraft |
| `assets/fonts/` | Font Inter yang disematkan di CSS agar berfungsi saat HTML dibuka langsung, beserta lisensinya |

Tampilan desktop mengikuti desain FigCraft pada lebar 1440 px. Layout menyesuaikan untuk tablet dan HP. Judul memakai Garamond dari sistem jika tersedia.

Shop mendukung filter, pengurutan, dan pencarian. Keranjang menyimpan item di browser selama penyimpanan lokal tersedia. Jika keranjang perlu dibagikan antarhalaman dengan konsisten, jalankan folder ini melalui server statis lokal. Dengan Python terpasang, jalankan `python -m http.server 8000` dari folder ini, lalu buka `http://localhost:8000`.

Harga, diskon, alamat email, dan peta menggunakan data demo. Formulir Contact membuka draf email di aplikasi pengguna. Prototype ini berjalan tanpa backend.
