# SIDESA KARANGRESIK

**Sistem Informasi Digital Desa Karangresik** — Portal web publik sekaligus CMS Admin untuk Pemerintah **Desa Karangresik, Kecamatan Jamanis, Kabupaten Tasikmalaya, Provinsi Jawa Barat** (Kode Pos `46175`, Kode Wilayah Kemendagri `32.06.35.2008`, koordinat `7°10′35″LS 108°09′50″BT`).

Dibangun menggunakan arsitektur **Serverless BaaS** (React + Supabase) sehingga cukup menjalankan frontend saja di lokal maupun saat deploy ke Vercel, tanpa perlu server backend terpisah.

---

## Fitur Utama

### 1. Halaman Publik
- **Beranda (`/`):** Hero layar penuh dengan foto latar HD multi-slide otomatis (interval 12 detik, tombol minimalis, swipe jari di HP, fallback hijau solid jika belum ada foto), Spotlight Kepala Desa (responsif di atas pada HP & kanan pada desktop), pencarian lintas modul, pintasan layanan, berita terbaru, highlight UMKM, ringkasan APBDes, agenda, dan pratinjau peta.
- **Profil & Transparansi (`/profil`):** Identitas desa, sejarah, visi & misi, struktur perangkat desa, infografis demografi penduduk, serta **Transparansi APBDes** lengkap dengan rincian sumber pendapatan dan penggunaan belanja per bidang + program kerja.
- **Direktori UMKM (`/umkm`):** Katalog usaha warga dengan filter kategori & dusun, pencarian, detail harga/jam buka, serta tombol **Pesan via WhatsApp** (auto-format `08...` → `628...`).
- **Peta Interaktif Desa (`/peta`):** Peta Leaflet interaktif yang otomatis menggabungkan pin **Fasilitas Umum** (termasuk Kantor Desa, Polsek Jamanis, dll.) dan **Lokasi UMKM**, lengkap dengan filter kategori & tombol **Rute Google Maps**.
- **Panduan Layanan Surat (`/layanan`):** Daftar jenis surat desa, rincian syarat berkas, alur pengurusan, dan estimasi waktu.
- **Berita & Kegiatan (`/berita`, `/berita/:slug`):** Artikel bergaya editorial dengan subjudul, kutipan, sisip foto di tengah artikel, galeri dokumentasi tambahan (lightbox), serta sidebar interaktif (info baca, tombol bagikan WhatsApp, daftar isi, berita terbaru, dan pintasan layanan).
- **Agenda Desa (`/agenda`):** Jadwal kegiatan warga dengan filter *Akan Datang* dan *Sudah Lewat*.
- **Galeri Desa (`/galeri`):** Arsip dokumentasi desa per kategori dengan tampilan lightbox.
- **Kontak Penting (`/kontak`):** Daftar nomor layanan darurat & pemerintahan (Kantor Desa, Bidan, Ambulans, Babinsa, Bhabinkamtibmas) dengan akses telepon/WhatsApp langsung.
- **PWA Siap Pasang:** Mendukung *Add to Home Screen* di ponsel warga (`manifest.webmanifest` & `sw.js`).

### 2. Dashboard Admin (`/admin/*`)
Seluruh rute admin dilindungi `ProtectedRoute` via Supabase Auth (`/login`):
- **Dashboard Overview (`/admin/dashboard`):** Ringkasan statistik, tombol aksi cepat, dan generator **Poster QR Code Portal Desa (Siap Cetak PNG)**.
- **Kelola UMKM, Peta & Fasum, Layanan Surat, Perangkat Desa, Agenda, Galeri, Kontak Penting:** CRUD lengkap, input koordinat copy-paste Google Maps (`lat, lng` otomatis terpecah), auto-format WhatsApp, serta **Export CSV** siap buka di Excel.
- **Kelola Berita (`/admin/berita`):** Editor artikel dengan toolbar format (`##`, `**...**`, `>`, `-`), tab **Tulis / Pratinjau**, sisip foto inline di paragraf, upload **Galeri Foto Tambahan (multi-foto)**, dan status **Publish / Draft**.
- **Profil & APBDes (`/admin/profil-desa` — Mode *Update-Only*):** Kelola Logo Desa, **Foto Hero Beranda HD (multi-foto + atur urutan)**, Identitas & Kontak, Sejarah & Visi-Misi, Demografi, serta Rincian APBDes (sumber pendapatan & bidang belanja).
- **Panduan Operator (`/admin/panduan`):** Dokumentasi internal interaktif dengan pencarian topik dan tombol **Cetak Panduan**.
- **Pengaturan Akun (`/admin/pengaturan`):** Ganti kata sandi admin & logout.

---

## Teknologi

- **Frontend:** React 18, TypeScript, Vite 6, React Router v6
- **Styling:** Tailwind CSS v3 (Desain *Editorial Pemerintahan Modern* — `Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Ikon & Peta:** Lucide React, Leaflet & React-Leaflet, `qrcode`
- **Backend & Storage (BaaS):** Supabase (PostgreSQL, Row Level Security, Auth, Storage)
- **Deployment:** Vercel (`vercel.json` + HTTP Security Headers)

---

## Struktur Folder

```text
SIDESA(Karangresik)/
├── database/
│   ├── schema.sql          # Skema 9 tabel, RLS policies, dan konfigurasi 3 Storage Buckets
│   └── seed.sql            # Data awal realistis Desa Karangresik
├── public/
│   ├── manifest.webmanifest
│   └── sw.js               # Service worker ringan untuk PWA
├── src/
│   ├── components/
│   │   ├── admin/          # AdminModal (portal), QrCodePosterCard, dll.
│   │   ├── common/         # Reveal, ScrollToTopButton, VillageLogo, Toast, ProtectedRoute
│   │   ├── layout/         # PublicLayout (adaptive navbar), AdminLayout
│   │   └── map/            # VillageMap (Leaflet)
│   ├── data/               # Fallback data jika database belum terisi
│   ├── hooks/              # useAuth, useIdleLogout, usePageMeta
│   ├── lib/                # supabase.ts
│   ├── pages/
│   │   ├── admin/          # Halaman CMS Admin + Panduan Operator
│   │   └── public/         # Halaman publik website desa
│   ├── services/           # Layer query Supabase per modul
│   ├── types/              # Definisi TypeScript database
│   └── utils/              # Kompresi gambar, cleanup storage, format WA, parser artikel, export CSV
├── .env.example
├── DESIGN.md               # Panduan sistem desain website
├── PLAN.md                 # Blueprint teknis proyek
└── vercel.json             # Rewrite SPA & security headers
```

---

## Menjalankan di Lokal

### 1. Prasyarat
- Node.js `>= 18`
- Akun & proyek [Supabase](https://supabase.com)

### 2. Instalasi & Konfigurasi Environment
```bash
npm install
```

Salin `.env.example` menjadi `.env.local` lalu isi kredensial proyek Supabase Anda:
```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-atau-anon-key>
```

### 3. Setup Database & Storage Supabase
1. Buka **SQL Editor** di dashboard Supabase.
2. Jalankan isi file [`database/schema.sql`](database/schema.sql) untuk membuat 9 tabel, kebijakan RLS, serta 3 bucket publik (`umkm`, `berita`, `desa`) dengan batas ukuran `2MB` & tipe gambar (`JPEG`, `PNG`, `WebP`).
3. *(Opsional)* Jalankan [`database/seed.sql`](database/seed.sql) untuk mengisi data awal Desa Karangresik.
4. Di menu **Authentication → Providers → Email**, pastikan provider Email aktif dan matikan **Allow new users to sign up**, lalu buat akun operator desa secara manual di **Authentication → Users**.

### 4. Jalankan Development Server & Build
```bash
# Menjalankan server lokal (default: http://localhost:5173)
npm run dev

# Verifikasi TypeScript & production build
npm run build

# Pratinjau hasil build produksi
npm run preview
```

---

## Fitur Keamanan

- **Row Level Security (RLS):** Pengunjung publik hanya dapat membaca data (berita *Draft* terkunci dari akses publik); tulis/ubah/hapus hanya untuk admin terautentikasi.
- **Proteksi Upload & Auto-Cleanup:** Kompresi gambar otomatis di sisi klien (reguler `<400KB`, Hero HD `<950KB`), validasi MIME + batas server `2MB`, serta hapus otomatis file lama di Supabase Storage saat data diubah/dihapus.
- **Keamanan Sesi Admin:** Auto-logout otomatis setelah 30 menit tidak aktif dan *cooldown* 30 detik setelah 5 kali percobaan login gagal.
- **Security Headers:** Dikonfigurasi di `vercel.json` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

---

## Deploy ke Vercel

1. Hubungkan repositori GitHub ini ke [Vercel](https://vercel.com).
2. Tambahkan Environment Variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
3. Klik **Deploy** (konfigurasi SPA fallback & header sudah otomatis terbaca dari `vercel.json`).
