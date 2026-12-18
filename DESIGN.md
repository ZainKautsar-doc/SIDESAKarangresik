# DESIGN.md — Blueprint Redesign UI/UX SIDESA KARANGRESIK

> **Dokumen ini adalah *Design System & Layout Blueprint* resmi untuk redesign sisi Publik SIDESA KARANGRESIK.**
> Gaya visual menggabungkan **struktur & ritme portal desa modern (inspirasi layout `neglasari.id`)** dengan **identitas Editorial Pemerintahan Modern (Hijau Hutan `#14452F` + Emas `#B47B2B` + Kertas Hangat `#F7F5F0`)** agar seragam dengan Dashboard Admin yang sudah ada.

---

## 1. Prinsip Desain & Anti–AI Slop

1. **Kontras Ritme Antar-Seksi:** Hindari deretan kotak identik yang monoton. Ganti ritme secara sadar: *Full-Bleed Dark Hero* → *Floating Search & 6-Icon Strip* → *Clean White Service Grid* → *Full-Width Deep Forest Band (4-Step Glass Cards)* → *APBDes Circular Ring Stats* → *Asymmetric Editorial News Grid* → *UMKM & Interactive Map* → *Circular Aparatur Portraits* → *Editorial Footer*.
2. **Tipografi Berkarakter (Serif + Sans + Mono):**
   - **Display / Judul Seksi:** `Newsreader` (serif elegan, bobot `600`/`700`, `tracking-tight`).
   - **UI & Paragraf:** `Plus Jakarta Sans` (`400`/`500`/`600`/`700`).
   - **Angka, Tanggal, Koordinat, Rupiah:** `JetBrains Mono` (tabular & tegas).
3. **Elevasi Minimalis:** Gunakan hairline border (`#E4DFD3`) dan kontras warna latar (`#FFFFFF` di atas `#F7F5F0`) alih-alih *drop-shadow* tebal generik.
4. **Data-Driven & Fallback-Ready:** Seluruh konten dinamis berasal dari tabel Supabase (`info_desa`, `layanan_surat`, `berita`, `umkm`, `fasum`, `perangkat_desa`, `agenda`, `galeri`, `kontak_penting`) dan tetap tampil rapi sebelum foto asli desa diunggah.

---

## 2. Design Tokens (Selaras dengan Dashboard Admin)

| Token | Hex | Tailwind Class | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Forest Deep** | `#0A2519` | `forest-900` | Band gelap 4-langkah, overlay hero, footer, sidebar admin |
| **Forest Primary** | `#14452F` | `forest-700` | Tombol primer, aksen judul, ring APBDes, ikon aktif |
| **Forest Soft** | `#F1F6F3` | `forest-50` | Latar badge halus, hover state kartu |
| **Ochre Gold** | `#B47B2B` | `ochre-600` | Aksen highlight teks, kicker kategori, garis tipis |
| **Ochre Soft** | `#FBF6EC` | `ochre-50` | Latar badge kategori UMKM/Agenda |
| **Warm Paper** | `#F7F5F0` | `paper` | Latar utama halaman (alternating dengan `#FFFFFF`) |
| **Hairline Border** | `#E4DFD3` | `paper-line` | Garis pemisah antar-seksi & border kartu |
| **Ink Primary** | `#181C19` | `ink` | Teks utama (kontras tinggi, bukan hitam pekat) |
| **Ink Muted** | `#575E59` | `ink-muted` | Teks sekunder & deskripsi |
| **WhatsApp CTA** | `#15803D` | `green-700` | Khusus tombol pemesanan UMKM & kontak WA |

---

## 3. Header & Navigasi (`PublicLayout.tsx`)

### A. Perilaku Navbar Adaptif
- **Di Beranda (`/`):**
  - Posisi awal (`scrollY < 40`): **Transparan** (`bg-transparent text-white`) menyatu langsung di atas Full-Bleed Hero, dengan teks putih & tombol CTA pill `"Layanan Surat"` (`bg-white text-forest-900`).
  - Saat di-scroll (`scrollY >= 40`): Transisi halus (`transition-all duration-300`) menjadi **Putih Solid Sticky** (`bg-white/95 backdrop-blur-md border-b border-paper-line text-ink shadow-xs`).
- **Di Halaman Selain Beranda (`/profil`, `/umkm`, `/peta`, dll.):**
  - Langsung **Putih Solid Sticky** sejak awal agar keterbacaan teks selalu optimal.

### B. Struktur Menu (Rapi & Tidak Penuh Sesak)
- **Kiri:** `<VillageLogo />` + Wordmark `SIDESA Karangresik`.
- **Tengah/Kanan (Desktop):**
  - `Beranda` (`/`)
  - `Profil` (`/profil`)
  - `UMKM` (`/umkm`)
  - `Peta` (`/peta`)
  - `Layanan` (`/layanan`)
  - `Berita` (`/berita`)
  - Dropdown `Informasi ▾` (`Agenda Desa`, `Galeri Dokumentasi`, `Kontak & Darurat`)
  - Tombol Pill CTA kanan: `Layanan Surat` (`/layanan`) + ikon `Kontak Darurat` (`/kontak`).
- **Mobile:** Drawer 2–3 kolom yang bersih dan mudah disentuh.

### C. Footer Editorial (`bg-forest-900`)
- 3 Kolom: (1) Identitas + `<VillageLogo />` + Alamat & Jam Kerja, (2) Link Cepat 2 kolom (seluruh 9 rute publik), (3) Layanan & Kontak Cepat (`Kontak Darurat`, `Peta Desa`, `Transparansi APBDes`).
- Baris bawah: Hak cipta + tautan diskret `Portal Perangkat Desa` → `/login`.

---

## 4. Arsitektur Landing Page (`HomePage.tsx`) — 9 Seksi Berurutan

### Seksi 1: Full-Bleed Atmospheric Hero (Split Editorial + Spotlight Kepala Desa)
- **Latar:** Full-bleed dark forest landscape gradient (`from-forest-900 via-forest-900/90 to-forest-800/85`) dengan pola kontur/topografi halus (dan siap menerima gambar hero desa opsional di masa depan), melengkung halus/bersih di bawah.
- **Kolom Kiri (7 kolom):**
  - Kicker kecil: `Selamat Datang di`
  - Headline besar serif: `Desa Karangresik` (dengan aksen garis tipis vertikal emas/ochre).
  - Paragraf pengantar 2 baris tentang transparansi, pelayanan cepat, dan pemberdayaan warga.
  - 2 Tombol Pill:
    - Primer: `Panduan Layanan Surat →` (`bg-ochre-600 hover:bg-ochre-700 text-white rounded-full`)
    - Sekunder: `Jelajahi Desa ↓` (scroll halus ke seksi layanan, `border border-white/30 bg-white/10 text-white rounded-full`).
  - Micro-stats bar di bagian bawah hero (2–3 item berjejer dengan garis pemisah halus):
    - `{layananList.length} Layanan Surat` — *Syarat & alur transparan*
    - `Sen–Jum 08.00 – 15.00 WIB` — *Jam operasional Kantor Desa*
    - `{formatNumber(demografi.total_penduduk)} Jiwa` — *Penduduk terdaftar*
- **Kolom Kanan (5 kolom) — Spotlight Kepala Desa:**
  - Mengambil otomatis data urutan #1 dari tabel `perangkat_desa` (Kepala Desa).
  - Bingkai potret elegan dengan aksen lingkaran dekoratif halus (`forest-600/30` & `ochre-600/20`) + *floating nameplate pill* di bagian bawah: **Nama Kepala Desa** & **Jabatan**.
  - Jika `foto_url` Kepala Desa belum diunggah: tampilkan kartu potret elegan dengan `<VillageLogo />` + inisial/siluet terhormat agar tidak terlihat kosong.

### Seksi 2: Floating Global Search Bar + 6 Pintasan Ikon
- **Floating Search Bar** (sedikit menumpang di batas bawah Hero `-mt-7 relative z-20`):
  - Input pill putih bersih dengan tombol `Cari` (`bg-forest-700 text-white rounded-full`).
  - Ketik kata kunci lalu Enter / klik Cari → langsung menampilkan hasil cepat (dropdown hasil lintas **Layanan Surat, UMKM, Berita, Agenda, dan Lokasi Fasum**) yang bisa langsung diklik!
  - Di bawah input: chip *"Sering dicari:"* (`Surat Keterangan Usaha`, `UMKM Kuliner`, `APBDes`, `Peta Desa`, `Kontak Darurat`).
- **6 Pintasan Ikon Horizontal** (grid 3 kolom mobile / 6 kolom desktop, latar putih bersih):
  1. `Layanan Surat` (`/layanan`) — *Syarat & Alur*
  2. `APBDes {tahun}` (`/profil#apbdes`) — *Transparansi Dana*
  3. `Data Penduduk` (`/profil#demografi`) — *Statistik Demografi*
  4. `Direktori UMKM` (`/umkm`) — *Produk Warga*
  5. `Peta Desa` (`/peta`) — *Fasum & UMKM*
  6. `Kontak Darurat` (`/kontak`) — *Layanan Siaga*

### Seksi 3: Grid Panduan Layanan Surat ("Semua Panduan Layanan dalam Satu Portal")
- **Header Seksi:** Kicker `PELAYANAN ADMINISTRASI DESA` + Judul serif `Semua Panduan Layanan dalam Satu Portal` + tombol kanan `Lihat Semua Layanan →` (`/layanan`).
- **Grid 3–4 Kolom (maks 8 kartu):**
  - Kartu putih bersih (`border border-paper-line rounded-2xl p-5 hover:border-forest-200`).
  - Baris atas: Ikon lembut di kotak `bg-forest-50` + label kecil `Layanan Surat`.
  - Judul tegas `nama_surat` + estimasi waktu.
  - Footer kartu dengan garis halus: `Lihat Syarat & Alur →`.
- **Info Bar Bawah:** Strip tipis berisi informasi jam loket pelayanan Kantor Desa & tombol cepat `Hubungi Pelayanan` (`/kontak`).

### Seksi 4: Band Gelap Full-Width — "Bagaimana Alur Pengurusan Surat?"
- **Latar:** Full-width `bg-gradient-to-br from-forest-900 via-forest-800 to-forest-900 text-white` (memecah dominasi latar putih/terang, persis seperti band biru di referensi).
- **Header Terpusat:** Kicker `ALUR PELAYANAN DESA` + Judul serif `Bagaimana Cara Mengurus Surat?` + subjudul singkat.
- **4 Kartu Glassmorphic (`bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-6`):**
  - `01` **Pilih Jenis Surat** — Cek jenis surat yang dibutuhkan di halaman Layanan.
  - `02` **Siapkan Persyaratan** — Lengkapi fotokopi KTP, KK, & surat pengantar RT/RW dari rumah.
  - `03` **Serahkan ke Loket Desa** — Datang ke Kantor Desa pada jam kerja untuk verifikasi petugas.
  - `04` **Surat Selesai & Sah** — Dokumen ditandatangani Kepala Desa dan siap diambil.
  - Setiap kartu memiliki angka besar pudar (`01`–`04`) di pojok kanan atas dan ikon kotak putih di kiri atas.

### Seksi 5: Statistik Keuangan Desa (APBDes) — Circular Progress Ring
- **Header Terpusat:** Kicker `TRANSPARANSI KEUANGAN DESA` + Judul serif `Statistik Keuangan Desa` + subjudul singkat akuntabilitas APBDes Tahun `{apbdes.tahun}`.
- **3 Kartu Ringkasan Horizontal (Pendapatan, Belanja, Pembiayaan/Surplus):**
  - Setiap kartu menampilkan **SVG Circular Progress Ring** di kiri (menunjukkan proporsi/persentase realisasi atau porsi anggaran dengan warna `forest-700` & `ochre-600`) + label & nilai **Rupiah** berformat `font-mono` di kanan + garis aksen bawah tipis.
- **Footer Strip:** Teks *"Telusuri rincian APBDes, infografis, dan data demografi lengkap Desa Karangresik"* + tombol pill `Lihat Detail APBDes →` (`/profil`).

### Seksi 6: Berita Desa Karangresik (Grid Editorial Asimetris)
- **Header:** Judul serif `Berita Desa Karangresik` + deskripsi singkat + tombol pill `Lihat Semua Berita →` (`/berita`).
- **Baris Atas (Asimetris 12 kolom):**
  - **Kiri (7 kolom):** 1 kartu besar dengan foto sampul full-bleed (atau placeholder editorial `bg-forest-900 bg-contour`), *dark bottom gradient overlay*, badge kategori, judul serif putih besar, dan tanggal.
  - **Kanan (5 kolom):** 2 kartu horizontal (thumbnail kotak di kiri + kategori, judul 2 baris, & tanggal di kanan).
- **Baris Bawah (opsional jika berita > 3):** Grid 3 kolom kartu vertikal bersih dengan link `Baca selengkapnya →`.

### Seksi 7: Sorotan UMKM Warga & Cuplikan Peta Wilayah
- **UMKM Unggulan (4 kartu):**
  - Foto produk/usaha (atau placeholder elegan), badge kategori `ochre`, nama usaha, kisaran harga (`font-mono`), dusun, dan tombol langsung `Pesan via WhatsApp` (`bg-green-700`).
- **Cuplikan Peta Interaktif + Agenda Terdekat:**
  - Grid 12 kolom: Peta Leaflet interaktif (8 kolom) + Kartu **Agenda Terdekat** & **Galeri Terbaru** (4 kolom) agar seluruh modul SIDESA saling terhubung di Beranda.

### Seksi 8: Aparatur Desa Karangresik (Potret Melingkar)
- **Header:** Kicker `KAMI SIAP MELAYANI` + Judul serif `Aparatur Desa Karangresik` + tautan `Struktur Lengkap →` (`/profil`).
- **Grid 4 Kolom Terpusat:**
  - Foto lingkaran besar (`h-28 w-28 rounded-full`) dengan cincin halus `ring-4 ring-paper-warm` + pill status/jabatan (`bg-forest-700 text-white` menempel di tepi bawah lingkaran, persis referensi!) + Nama lengkap di bawahnya.

### Seksi 9: Banner Akses Cepat (PWA / Kontak Darurat)
- Kartu lebar terbagi 2 warna lembut (`bg-forest-900` di kiri untuk ajakan simpan website ke layar HP / akses cepat kontak darurat, preview bersih di kanan) sebelum menutup dengan **Footer Editorial**.

---

## 5. Penyelarasan Halaman Publik Lainnya

Agar transisi dari Beranda ke halaman lain terasa satu kesatuan:
- **Banner Header Halaman Sub-Rute** (`/profil`, `/umkm`, `/peta`, `/layanan`, `/berita`, `/agenda`, `/galeri`, `/kontak`): gunakan jarak atas lega (`pt-10 pb-6`), kicker uppercase `ochre-700`/`forest-700`, judul `font-serif text-3xl sm:text-4xl`, dan garis pemisah tipis `border-b border-paper-line`.
- **Komponen Konsisten:** semua tombol pill/rounded-xl menggunakan `forest-700`, filter aktif `bg-forest-700 text-white`, filter non-aktif `bg-white border border-paper-line`, dan angka/tanggal `font-mono`.
- **Anchor Link:** tambahkan `id="demografi"` dan `id="apbdes"` di `ProfilPage.tsx` agar pintasan dari Beranda langsung menggulir tepat ke seksi yang dituju.

---

## 6. Prompt Eksekusi Redesign (Siap Pakai)

> Gunakan prompt ini untuk mengeksekusi desain di atas secara langsung:
>
> *"Baca `DESIGN.md` dan terapkan seluruh rancangan redesign tersebut pada `PublicLayout.tsx`, `HomePage.tsx`, serta anchor/penyelarasan di `ProfilPage.tsx`. Pastikan Navbar transparan di atas Full-Bleed Hero Beranda dan berubah putih solid saat di-scroll, Floating Global Search berfungsi mencari lintas Layanan/UMKM/Berita/Agenda/Fasum secara real-time, Spotlight Kepala Desa mengambil data otomatis dari `perangkat_desa`, APBDes menampilkan SVG circular ring, Berita menggunakan grid asimetris, dan Aparatur Desa memakai kartu potret melingkar. Jalankan `npm run build` dan pastikan 0 error."*
