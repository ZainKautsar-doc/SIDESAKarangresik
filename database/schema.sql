-- ============================================================================
-- SIDESA KARANGRESIK — Skema Database, Seed Awal, RLS & Storage Policies
-- Jalankan skrip ini di Supabase SQL Editor
-- ============================================================================

-- 1. Tabel Berita & Kegiatan
CREATE TABLE IF NOT EXISTS berita (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  judul TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  kategori TEXT DEFAULT 'Kegiatan',
  konten TEXT NOT NULL,
  gambar_url TEXT,
  galeri_urls TEXT[] DEFAULT '{}',
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabel Direktori UMKM (Otomatis muncul di Peta jika lat & lng terisi)
CREATE TABLE IF NOT EXISTS umkm (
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
CREATE TABLE IF NOT EXISTS fasum (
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
CREATE TABLE IF NOT EXISTS layanan_surat (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama_surat TEXT NOT NULL,
  deskripsi TEXT,
  persyaratan TEXT[] NOT NULL DEFAULT '{}',
  alur TEXT,
  estimasi_waktu TEXT DEFAULT '1 Hari Kerja',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Tabel Perangkat Desa
CREATE TABLE IF NOT EXISTS perangkat_desa (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL,
  urutan INT DEFAULT 99,
  foto_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Tabel Profil, Identitas, Demografi & APBDes (Update-Only JSON Store)
CREATE TABLE IF NOT EXISTS info_desa (
  key TEXT PRIMARY KEY, -- 'identitas', 'profil', 'demografi', 'apbdes'
  konten JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- Seed Data Awal info_desa (Idempotent — aman dijalankan ulang)
-- ============================================================================
INSERT INTO info_desa (key, konten) VALUES
(
  'identitas',
  '{
    "nama_desa": "Desa Karangresik",
    "kecamatan": "Kecamatan",
    "kabupaten": "Kabupaten",
    "alamat": "Jl. Raya Desa Karangresik No. 1",
    "email": "admin@karangresik.desa.id",
    "telepon": "-",
    "jam_kerja": "Senin - Jumat, 08.00 - 15.00 WIB",
    "logo_url": ""
  }'::jsonb
),
(
  'profil',
  '{
    "sejarah": "Sejarah singkat Desa Karangresik akan diperbarui oleh pemerintah desa.",
    "visi": "Terwujudnya Desa Karangresik yang Maju, Mandiri, dan Sejahtera.",
    "misi": [
      "Meningkatkan kualitas pelayanan publik berbasis digital.",
      "Mendorong pertumbuhan ekonomi lokal dan pemberdayaan UMKM.",
      "Mewujudkan tata kelola pemerintahan desa yang transparan."
    ],
    "luas_wilayah": "0 Ha",
    "batas_utara": "-",
    "batas_selatan": "-",
    "batas_timur": "-",
    "batas_barat": "-"
  }'::jsonb
),
(
  'demografi',
  '{
    "tahun": "2026",
    "total_penduduk": 0,
    "total_kk": 0,
    "laki_laki": 0,
    "perempuan": 0,
    "dusun": [
      {"nama": "Dusun I", "jumlah": 0},
      {"nama": "Dusun II", "jumlah": 0}
    ]
  }'::jsonb
),
(
  'apbdes',
  '{
    "tahun": "2026",
    "pendapatan": 0,
    "belanja": 0,
    "pembiayaan": 0,
    "infografis_url": ""
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
ALTER TABLE berita ENABLE ROW LEVEL SECURITY;
ALTER TABLE umkm ENABLE ROW LEVEL SECURITY;
ALTER TABLE fasum ENABLE ROW LEVEL SECURITY;
ALTER TABLE layanan_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE perangkat_desa ENABLE ROW LEVEL SECURITY;
ALTER TABLE info_desa ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses: Publik hanya READ (Draft berita tidak dapat diakses publik), Admin FULL ACCESS
DROP POLICY IF EXISTS "Public Read Berita" ON berita;
DROP POLICY IF EXISTS "Admin All Berita" ON berita;
CREATE POLICY "Public Read Berita" ON berita FOR SELECT USING (is_published = true OR auth.role() = 'authenticated');
CREATE POLICY "Admin All Berita" ON berita FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read UMKM" ON umkm;
DROP POLICY IF EXISTS "Admin All UMKM" ON umkm;
CREATE POLICY "Public Read UMKM" ON umkm FOR SELECT USING (true);
CREATE POLICY "Admin All UMKM" ON umkm FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read Fasum" ON fasum;
DROP POLICY IF EXISTS "Admin All Fasum" ON fasum;
CREATE POLICY "Public Read Fasum" ON fasum FOR SELECT USING (true);
CREATE POLICY "Admin All Fasum" ON fasum FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read Layanan" ON layanan_surat;
DROP POLICY IF EXISTS "Admin All Layanan" ON layanan_surat;
CREATE POLICY "Public Read Layanan" ON layanan_surat FOR SELECT USING (true);
CREATE POLICY "Admin All Layanan" ON layanan_surat FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read Perangkat" ON perangkat_desa;
DROP POLICY IF EXISTS "Admin All Perangkat" ON perangkat_desa;
CREATE POLICY "Public Read Perangkat" ON perangkat_desa FOR SELECT USING (true);
CREATE POLICY "Admin All Perangkat" ON perangkat_desa FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read Info Desa" ON info_desa;
DROP POLICY IF EXISTS "Admin All Info Desa" ON info_desa;
CREATE POLICY "Public Read Info Desa" ON info_desa FOR SELECT USING (true);
CREATE POLICY "Admin All Info Desa" ON info_desa FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ============================================================================
-- Supabase Storage Buckets & Policies (umkm, berita, desa)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('umkm', 'umkm', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('berita', 'berita', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('desa', 'desa', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Policy baca publik untuk ketiga bucket
DROP POLICY IF EXISTS "Public Read Storage SIDESA" ON storage.objects;
CREATE POLICY "Public Read Storage SIDESA"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('umkm', 'berita', 'desa'));

-- Policy tulis/ubah/hapus khusus admin terautentikasi
DROP POLICY IF EXISTS "Admin Insert Storage SIDESA" ON storage.objects;
CREATE POLICY "Admin Insert Storage SIDESA"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('umkm', 'berita', 'desa')
    AND auth.role() = 'authenticated'
  );

DROP POLICY IF EXISTS "Admin Update Storage SIDESA" ON storage.objects;
CREATE POLICY "Admin Update Storage SIDESA"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('umkm', 'berita', 'desa')
    AND auth.role() = 'authenticated'
  );

DROP POLICY IF EXISTS "Admin Delete Storage SIDESA" ON storage.objects;
CREATE POLICY "Admin Delete Storage SIDESA"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('umkm', 'berita', 'desa')
    AND auth.role() = 'authenticated'
  );


-- ============================================================================
-- Ekstensi Modul Lanjutan: Agenda Desa, Galeri Dokumentasi & Kontak Penting
-- ============================================================================

-- 7. Tabel Agenda & Jadwal Kegiatan Desa
CREATE TABLE IF NOT EXISTS agenda (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  judul TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'Kegiatan', -- 'Pemerintahan', 'Kesehatan', 'Kegiatan', 'Sosial', 'Bantuan'
  tanggal DATE NOT NULL,
  waktu TEXT,
  lokasi TEXT,
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Tabel Galeri Dokumentasi Desa
CREATE TABLE IF NOT EXISTS galeri (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  judul TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'Kegiatan', -- 'Kegiatan', 'Potensi Desa', 'Pembangunan', 'UMKM'
  keterangan TEXT,
  foto_url TEXT NOT NULL,
  tanggal DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Tabel Kontak Penting & Darurat Desa
CREATE TABLE IF NOT EXISTS kontak_penting (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama TEXT NOT NULL,
  jabatan_instansi TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'Pelayanan', -- 'Darurat', 'Kesehatan', 'Keamanan', 'Pelayanan'
  no_telp TEXT,
  no_wa TEXT, -- format '628xxxxxxxxxx'
  keterangan TEXT,
  urutan INT DEFAULT 99,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE galeri ENABLE ROW LEVEL SECURITY;
ALTER TABLE kontak_penting ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Agenda" ON agenda;
DROP POLICY IF EXISTS "Admin All Agenda" ON agenda;
CREATE POLICY "Public Read Agenda" ON agenda FOR SELECT USING (true);
CREATE POLICY "Admin All Agenda" ON agenda FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read Galeri" ON galeri;
DROP POLICY IF EXISTS "Admin All Galeri" ON galeri;
CREATE POLICY "Public Read Galeri" ON galeri FOR SELECT USING (true);
CREATE POLICY "Admin All Galeri" ON galeri FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public Read Kontak" ON kontak_penting;
DROP POLICY IF EXISTS "Admin All Kontak" ON kontak_penting;
CREATE POLICY "Public Read Kontak" ON kontak_penting FOR SELECT USING (true);
CREATE POLICY "Admin All Kontak" ON kontak_penting FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
