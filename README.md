# Sanitary Layout · Katalog Produk

Buka `index.html` di browser untuk memulai. Menu utama membuka Home, About Us, Products, Clients, dan Contact Us. Semua aset yang dibutuhkan tersedia di folder ini.

| Lokasi | Isi |
| --- | --- |
| `index.html`, `products.html`, `rooms.html` | Beranda dengan carousel kategori, katalog produk, dan panduan ruangan |
| `about.html`, `inspiration.html`, `sale.html`, `contact.html` | Profil H&C, inspirasi, pilihan produk, dan kontak |
| `clients.html` | Galeri klien yang dipublikasikan H&C Towel |
| `assets/css/` dan `assets/js/` | Gaya dan interaksi bersama |
| `assets/brand/`, `assets/images/`, `assets/maps/` | Logo, foto WebP, dan peta dari desain FigCraft |
| `assets/fonts/` | Font Inter yang disematkan di CSS agar berfungsi saat HTML dibuka langsung, beserta lisensinya |

Tampilan desktop mengikuti desain FigCraft pada lebar 1440 px. Layout menyesuaikan untuk tablet dan HP. Judul memakai Garamond dari sistem jika tersedia.

Halaman Products menampilkan 25 produk dengan foto, nama, deskripsi, filter kategori, dan pencarian. Tautan `shop.html` lama dialihkan ke `products.html` dengan parameter kategori dan fragmen URL tetap diteruskan. Untuk memakai server statis lokal, jalankan `python -m http.server 8000` dari folder ini dengan Python terpasang, lalu buka `http://localhost:8000`.

Halaman Contact Us memuat kontak resmi Denpasar dan Jakarta serta peta kantor pusat. Formulir membuka draf email ke kantor pusat di aplikasi pengguna. Katalog ini berjalan tanpa backend.

Tombol **Ask on WhatsApp** di Home dan Products memakai nomor uji pada `whatsappNumber` di `assets/js/prototype.js`. Ganti nilai tersebut dengan nomor lengkap dalam format internasional tanpa tanda plus, spasi, atau tanda hubung.
