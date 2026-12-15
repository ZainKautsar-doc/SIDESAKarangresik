# PLAN.md — SIDESA KARANGRESIK (Sistem Informasi Digital Desa Karangresik)

> **Dokumen ini dirancang sebagai *Technical Blueprint* & *Single Source of Truth* untuk pengembangan mandiri berbasis AI Coding Assistant.**

---

## 1. Ringkasan Proyek
* **Nama Sistem:** SIDESA KARANGRESIK (Sistem Informasi Digital Desa Karangresik)
* **Tujuan Utama:** Menyediakan pusat informasi digital resmi Desa Karangresik (profil desa, transparansi publikasi, layanan administrasi, peta interaktif wilayah, dan direktori UMKM lokal terintegrasi WhatsApp) beserta **Dashboard Admin (CMS)** yang aman dan mudah dioperasikan oleh perangkat desa setelah masa KKN berakhir.
* **Target Waktu:** Rapid Development (MVP fungsional secepatnya menggunakan data *dummy/placeholder* terlebih dahulu sebelum data resmi desa dan logo terkumpul).
* **Strategi Deployment:** Hosting gratis di Vercel (`*.vercel.app`) pada tahap awal, diikuti migrasi *custom domain* murah pada tahap serah terima.

---

## 2. Tech Stack & Arsitektur
* **Frontend Framework:** React 18+ (Vite) + TypeScript (`.tsx`)
* **Routing:** `react-router-dom` (v6+)
* **Styling & UI:** Tailwind CSS + `lucide-react` (ikon)
* **Peta Interaktif:** `leaflet` + `react-leaflet` (menggunakan *tile* OpenStreetMap gratis; tombol navigasi mengarah ke `https://www.google.com/maps/search/?api=1&query={lat},{lng}`)
* **Backend-as-a-Service (BaaS):** Supabase
  * **Database:** PostgreSQL
  * **Authentication:** Email & Password (Registrasi publik dinonaktifkan)
  * **Storage:** Supabase Storage Buckets (`public` read, `authenticated` write)
* **Deployment:** Vercel (wajib menyertakan konfigurasi `vercel.json` untuk *SPA rewrite* agar refresh pada route non-root tidak 404).

---

## 3. Identitas Visual & Desain Sistem
* **Tema Warna Default (Pemerintahan & Alam Desa):**
  * **Primary:** Emerald Green (`#047857` / `emerald-700`) — identitas utama, tombol aksi primer, header aktif.
  * **Secondary / Accent:** Amber Gold (`#D97706` / `amber-600`) — sorotan CTA penting dan badge kategori.
  * **WhatsApp CTA:** Green (`#16A34A` / `green-600`) — khusus tombol pemesanan UMKM.
  * **Background & Surface:** Slate Light (`#F8FAFC` / `slate-50`) & Pure White (`#FFFFFF`).
  * **Text:** Slate Dark (`#0F172A` / `slate-900`) & Muted (`#475569` / `slate-600`).
* **Placeholder Aset (Sebelum Logo Desa Tersedia):**
  * Buat komponen `<VillageLogo />` terpusat yang merender vektor SVG lambang perisai/padi-kapas bawaan atau mengambil URL logo dari tabel `info_desa` jika admin sudah mengunggah logo resmi.
* **Prinsip UX:** Mobile-first (mayoritas warga mengakses lewat HP), tipografi bersih (`Inter` / `Plus Jakarta Sans`), kartu informasi dengan kontras tinggi, dan *loading skeleton* saat mengambil data dari Supabase.

---

## 4. Arsitektur Halaman & Routing

### A. Halaman Publik (Tanpa Login)
1. `/` — **Beranda:** Hero section, statistik ringkas desa, pintasan layanan administrasi, sorotan 3–4 UMKM unggulan, 3 berita terbaru, dan cuplikan peta desa.
2. `/profil` — **Profil & Transparansi Desa:** Sejarah singkat, visi & misi, struktur perangkat desa (grid foto & jabatan), infografis demografi penduduk, dan ringkasan APBDes.
3. `/umkm` — **Direktori UMKM:** Filter kategori (`Semua`, `Kuliner`, `Kelontong`, `Jasa`, `Kerajinan`), pencarian nama usaha/produk, kartu katalog (foto, harga, jam buka, dusun), tombol **"Pesan via WhatsApp"**, dan tombol **"Lihat di Peta"**.
4. `/peta` — **Peta Interaktif Desa:** Peta layar penuh/besar yang menggabungkan pin **Fasilitas Umum** dan pin **UMKM** dengan filter layer kategori serta popup detail + tombol *"Buka di Google Maps"*.
5. `/layanan` — **Panduan Layanan Administrasi:** Daftar jenis surat desa (SKU, Domisili, Pengantar KTP/KK, SKTM, dll.) dalam format akordeon/kartu berisi daftar syarat dokumen, alur pengurusan, dan estimasi waktu selesai.
6. `/berita` & `/berita/:slug` — **Berita & Kegiatan:** Daftar artikel kegiatan desa beserta halaman detail artikel lengkap.

### B. Halaman Autentikasi & Admin (Terproteksi)
1. `/login` — **Login Khusus Admin:** Form email & password tanpa tautan registrasi. Redirect otomatis ke `/admin/dashboard` jika sesi sudah aktif.
2. `/admin` (Protected Route Wrapper — redirect ke `/login` jika belum autentikasi):
   * `/admin/dashboard` — Ringkasan jumlah data (UMKM, Berita, Fasum, Layanan) & tombol pintasan cepat.
   * `/admin/umkm` — CRUD Direktori UMKM.
   * `/admin/berita` — CRUD Berita & Kegiatan (termasuk toggle `Publish` / `Draft`).
   * `/admin/peta` — CRUD Titik Lokasi Fasilitas Umum.
   * `/admin/layanan` — CRUD Panduan Layanan Surat.
   * `/admin/perangkat` — CRUD Struktur Perangkat Desa.
   * `/admin/profil-desa` — Form *Update-Only* untuk Identitas/Logo Desa, Visi-Misi, Sejarah, Demografi, dan APBDes.
   * `/admin/pengaturan` — Form ganti password mandiri bagi operator desa.

---

## 5. Skema Database & Keamanan (Supabase SQL)

Jalankan skrip SQL berikut di **Supabase SQL Editor**:

```sql
-- 1. Tabel Berita & Kegiatan
CREATE TABLE berita (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  judul TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  kategori TEXT DEFAULT 'Kegiatan',
  konten TEXT NOT NULL,
  gambar_url TEXT,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabel Direktori UMKM (Otomatis muncul di Peta jika lat & lng terisi)
CREATE TABLE umkm (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama_usaha TEXT NOT NULL,
  pemilik TEXT,
  kategori TEXT NOT NULL, -- 'Kuliner', 'Kelontong', 'Jasa', 'Kerajinan'
  deskripsi TEXT,
  daftar_produk TEXT,
  kisaran_harga TEXT,
  jam_buka TEXT,
  no_wa TEXT NOT NULL, -- Tersimpan dalam format '628xxxxxxxxxx'
  dusun TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  foto_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tabel Peta Fasilitas Umum (Fasum)
CREATE TABLE fasum (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL, -- 'Pemerintahan', 'Pendidikan', 'Kesehatan', 'Ibadah', 'Olahraga'
  dusun TEXT,
  alamat TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Tabel Panduan Layanan Administrasi
CREATE TABLE layanan_surat (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama_surat TEXT NOT NULL,
  deskripsi TEXT,
  persyaratan TEXT[] NOT NULL DEFAULT '{}',
  alur TEXT,
  estimasi_waktu TEXT DEFAULT '1 Hari Kerja',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Tabel Perangkat Desa
CREATE TABLE perangkat_desa (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL,
  urutan INT DEFAULT 99,
  foto_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Tabel Profil, Identitas, Demografi & APBDes (Update-Only JSON Store)
CREATE TABLE info_desa (
  key TEXT PRIMARY KEY, -- 'identitas', 'profil', 'demografi', 'apbdes'
  konten JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Seed Data Awal info_desa (Agar halaman tidak kosong saat pertama kali dijalankan)
INSERT INTO info_desa (key, konten) VALUES
('identitas', '{"nama_desa": "Desa Karangresik", "kecamatan": "Kecamatan", "kabupaten": "Kabupaten", "alamat": "Jl. Raya Desa Karangresik No. 1", "email": "admin@karangresik.desa.id", "telepon": "-", "jam_kerja": "Senin - Jumat, 08.00 - 15.00 WIB", "logo_url": ""}'),
('profil', '{"sejarah": "Sejarah singkat Desa Karangresik akan diperbarui oleh pemerintah desa.", "visi": "Terwujudnya Desa Karangresik yang Maju, Mandiri, dan Sejahtera.", "misi": ["Meningkatkan kualitas pelayanan publik berbasis digital.", "Mendorong pertumbuhan ekonomi lokal dan pemberdayaan UMKM.", "Mewujudkan tata kelola pemerintahan desa yang transparan."], "luas_wilayah": "0 Ha", "batas_utara": "-", "batas_selatan": "-", "batas_timur": "-", "batas_barat": "-"}'),
('demografi', '{"tahun": "2026", "total_penduduk": 0, "total_kk": 0, "laki_laki": 0, "perempuan": 0, "dusun": [{"nama": "Dusun I", "jumlah": 0}, {"nama": "Dusun II", "jumlah": 0}]}'),
('apbdes', '{"tahun": "2026", "pendapatan": 0, "belanja": 0, "pembiayaan": 0, "infografis_url": ""}');

-- Aktifkan Row Level Security (RLS)
ALTER TABLE berita ENABLE ROW LEVEL SECURITY;
ALTER TABLE umkm ENABLE ROW LEVEL SECURITY;
ALTER TABLE fasum ENABLE ROW LEVEL SECURITY;
ALTER TABLE layanan_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE perangkat_desa ENABLE ROW LEVEL SECURITY;
ALTER TABLE info_desa ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses: Publik hanya READ, Admin (authenticated) FULL ACCESS
CREATE POLICY "Public Read Berita" ON berita FOR SELECT USING (true);
CREATE POLICY "Admin All Berita" ON berita FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read UMKM" ON umkm FOR SELECT USING (true);
CREATE POLICY "Admin All UMKM" ON umkm FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Fasum" ON fasum FOR SELECT USING (true);
CREATE POLICY "Admin All Fasum" ON fasum FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Layanan" ON layanan_surat FOR SELECT USING (true);
CREATE POLICY "Admin All Layanan" ON layanan_surat FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Perangkat" ON perangkat_desa FOR SELECT USING (true);
CREATE POLICY "Admin All Perangkat" ON perangkat_desa FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public Read Info Desa" ON info_desa FOR SELECT USING (true);
CREATE POLICY "Admin All Info Desa" ON info_desa FOR ALL USING (auth.role() = 'authenticated');
```

### Konfigurasi Storage Buckets (Supabase Storage)
Buat 3 bucket dengan akses **Public** (dan policy *Insert/Update/Delete* hanya untuk `authenticated`):
1. `umkm` — Foto usaha & produk UMKM.
2. `berita` — Foto dokumentasi berita & kegiatan.
3. `desa` — Logo desa, foto perangkat desa, dan gambar infografis APBDes.

---

## 6. Aturan Logika Bisnis & Helper Wajib (`src/utils/`)

Agar aplikasi tahan terhadap kesalahan input oleh operator desa non-teknis, terapkan 4 fungsi *utility* berikut sejak awal:

1. **Normalisasi Nomor WhatsApp (`formatWhatsApp.ts`):**
   * Mengubah input `0812-3456-7890` atau `+62 812...` menjadi format bersih `6281234567890` sebelum disimpan ke database.
   * Menyediakan generator link pesan otomatis: `https://wa.me/${no_wa}?text=${encodeURIComponent(`Halo ${nama_usaha}, saya melihat katalog usaha Anda di website SIDESA Karangresik...`)}`.
2. **Parser Koordinat Google Maps (`parseCoordinates.ts`):**
   * Di form admin (UMKM & Fasum), sediakan 1 kolom input teks *"Tempel Koordinat dari Google Maps"* yang menerima string seperti `-7.312456, 108.221345` lalu otomatis memecahnya menjadi `lat: number` dan `lng: number`.
3. **Kompresi Gambar Client-Side (`compressImage.ts`):**
   * Sebelum file diunggah ke Supabase Storage, kompres gambar via HTML5 `<canvas>` agar lebar maksimal `1200px` dan ukuran file di bawah `400KB` (format JPEG/WebP).
4. **Slug Generator Otomatis (`slugify.ts`):**
   * Membuat URL ramah SEO dari judul berita secara otomatis saat admin mengetik judul (ditambah suffix random singkat jika judul kembar).

---

## 7. Struktur Direktori Proyek

```text
sidesa-karangresik/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PublicLayout.tsx      # Navbar, Footer (dengan link tersembunyi ke /login)
│   │   │   └── AdminLayout.tsx       # Sidebar navigasi dashboard & tombol Logout
│   │   ├── common/
│   │   │   ├── VillageLogo.tsx       # Render logo resmi dari DB atau fallback SVG
│   │   │   ├── ProtectedRoute.tsx    # Auth guard mengecek sesi Supabase
│   │   │   └── MapViewer.tsx         # Komponen peta Leaflet reusable
│   ├── lib/
│   │   └── supabase.ts               # Inisialisasi createClient Supabase
│   ├── types/
│   │   └── database.ts               # Interface TypeScript untuk semua tabel
│   ├── utils/
│   │   ├── formatWhatsApp.ts
│   │   ├── parseCoordinates.ts
│   │   ├── compressImage.ts
│   │   └── slugify.ts
│   ├── pages/
│   │   ├── public/
│   │   │   ├── HomePage.tsx
│   │   │   ├── ProfilPage.tsx
│   │   │   ├── UmkmPage.tsx
│   │   │   ├── PetaPage.tsx
│   │   │   ├── LayananPage.tsx
│   │   │   ├── BeritaListPage.tsx
│   │   │   └── BeritaDetailPage.tsx
│   │   └── admin/
│   │       ├── LoginPage.tsx
│   │       ├── DashboardPage.tsx
│   │       ├── ManageUmkmPage.tsx
│   │       ├── ManageBeritaPage.tsx
│   │       ├── ManagePetaPage.tsx
│   │       ├── ManageLayananPage.tsx
│   │       ├── ManagePerangkatPage.tsx
│   │       ├── ManageProfilDesaPage.tsx
│   │       └── SettingsPage.tsx
│   ├── App.tsx                       # Definisi semua Route
│   └── main.tsx                      # Entry point + import CSS Leaflet
├── .env.local                        # VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
├── vercel.json                       # Rewrite rules untuk SPA React Router
└── PLAN.md                           # Dokumen blueprint ini
```

---

## 8. Roadmap Eksekusi Bertahap (Step-by-Step Prompts)

Gunakan urutan pengerjaan berikut agar setiap modul selesai tuntas dan langsung bisa diuji:

* **Fase 1: Inisialisasi & Koneksi Backend**
  * Setup proyek Vite + React + TypeScript + Tailwind CSS + React Router + Lucide + Leaflet.
  * Setup proyek Supabase, jalankan SQL skema & RLS, buat 3 storage buckets, dan buat 1 akun admin manual.
  * Buat `src/lib/supabase.ts`, `src/types/database.ts`, `vercel.json`, dan seluruh file di `src/utils/`.
* **Fase 2: Sistem Autentikasi & Kerangka Dashboard Admin**
  * Bangun `LoginPage.tsx`, `ProtectedRoute.tsx`, `AdminLayout.tsx`, dan `DashboardPage.tsx`.
  * Uji coba login/logout dan proteksi URL `/admin/*`.
* **Fase 3: Modul Manajemen Konten Admin (CRUD & Update)**
  * Bangun halaman pengelolaan di dalam `/admin`:
    1. `ManageUmkmPage.tsx` (dengan kompresi foto, parser koordinat, & format WA).
    2. `ManageBeritaPage.tsx` (dengan upload cover & status Publish/Draft).
    3. `ManagePetaPage.tsx` & `ManageLayananPage.tsx`.
    4. `ManagePerangkatPage.tsx`, `ManageProfilDesaPage.tsx` (update identitas/logo, demografi, APBDes), dan `SettingsPage.tsx` (ganti password).
  * Input 2–3 data contoh (*dummy*) lewat dashboard untuk menguji seluruh alur simpan dan upload gambar.
* **Fase 4: Antarmuka Publik & Peta Interaktif**
  * Bangun `PublicLayout.tsx` dan `HomePage.tsx`.
  * Bangun `UmkmPage.tsx` (filter kategori, search, tombol WA) dan `PetaPage.tsx` (Leaflet menggabungkan data `fasum` + `umkm`).
  * Bangun `ProfilPage.tsx`, `LayananPage.tsx`, `BeritaListPage.tsx`, dan `BeritaDetailPage.tsx`.
* **Fase 5: Deployment, Pengisian Data Real & Serah Terima**
  * Deploy ke Vercel dan uji tampilan responsif di HP.
  * Ganti logo desa dan isi data asli hasil survei KKN lewat Dashboard Admin.
  * Cetak QR Code URL website untuk ditempel di Kantor Desa + buat buku panduan singkat penggunaan dashboard untuk operator desa.