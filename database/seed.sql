-- ============================================================================
-- SIDESA KARANGRESIK — Data Dummy Awal (Seed Data)
-- Jalankan file ini di Supabase SQL Editor SETELAH menjalankan database/schema.sql
-- ============================================================================

-- 1. Update info_desa dengan data awal yang realistis
INSERT INTO info_desa (key, konten, updated_at) VALUES
(
  'identitas',
  '{
    "nama_desa": "Desa Karangresik",
    "kecamatan": "Kec. Jamanis",
    "kabupaten": "Kab. Tasikmalaya",
    "alamat": "Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis, Kab. Tasikmalaya, Jawa Barat 46175",
    "email": "pemdes@karangresik.desa.id",
    "telepon": "(0265) 334512",
    "jam_kerja": "Senin - Jumat, 08.00 - 15.00 WIB",
    "logo_url": ""
  }'::jsonb,
  now()
),
(
  'profil',
  '{
    "sejarah": "Desa Karangresik merupakan salah satu desa yang terletak di Kecamatan Jamanis, Kabupaten Tasikmalaya, Provinsi Jawa Barat, dengan kode pos 46175 dan kode wilayah Kemendagri 32.06.35.2008. Secara geografis, wilayah ini berada di koordinat 7°10′35″LS 108°09′50″BT serta berdekatan dengan desa-desa lain di Kecamatan Jamanis seperti Bojonggaok, Condong, Geresik, Karangmulya, Karangsembung, Sindangraja, dan Tanjungmekar. Desa ini juga menjadi lokasi sejumlah fasilitas pelayanan publik kecamatan, salah satunya Polsek Jamanis yang beralamat di Jalan Raya Jamanis.",
    "visi": "Terwujudnya Desa Karangresik yang Maju, Mandiri, Transparan, dan Sejahtera Berbasis Pemberdayaan Masyarakat dan Digitalisasi Layanan.",
    "misi": [
      "Meningkatkan kualitas dan kecepatan pelayanan administrasi publik berbasis sistem informasi digital.",
      "Mendorong pertumbuhan ekonomi kerakyatan melalui penguatan daya saing UMKM dan produk unggulan lokal.",
      "Mewujudkan tata kelola pemerintahan desa yang transparan, akuntabel, dan partisipatif.",
      "Meningkatkan kualitas infrastruktur lingkungan, pendidikan, serta kesehatan masyarakat secara merata."
    ],
    "luas_wilayah": "Kode Kemendagri 32.06.35.2008 • Kode Pos 46175",
    "batas_utara": "Desa Karangmulya / Condong",
    "batas_selatan": "Desa Karangsembung / Tanjungmekar",
    "batas_timur": "Desa Geresik / Bojonggaok",
    "batas_barat": "Desa Sindangraja"
  }'::jsonb,
  now()
),
(
  'demografi',
  '{
    "tahun": "2026",
    "total_penduduk": 4862,
    "total_kk": 1495,
    "laki_laki": 2458,
    "perempuan": 2404,
    "dusun": [
      {"nama": "Dusun Karangresik Krajan", "jumlah": 1340},
      {"nama": "Dusun Sukamaju", "jumlah": 1195},
      {"nama": "Dusun Sindangsari", "jumlah": 1212},
      {"nama": "Dusun Mekarwangi", "jumlah": 1115}
    ]
  }'::jsonb,
  now()
),
(
  'apbdes',
  '{
    "tahun": "2026",
    "pendapatan": 1845000000,
    "belanja": 1792500000,
    "pembiayaan": 52500000,
    "infografis_url": "",
    "rincian_pendapatan": [
      {"sumber": "Dana Desa (DD)", "jumlah": 985000000},
      {"sumber": "Alokasi Dana Desa (ADD)", "jumlah": 520000000},
      {"sumber": "Bagi Hasil Pajak & Retribusi Daerah (BHPRD)", "jumlah": 145000000},
      {"sumber": "Bantuan Keuangan Provinsi / Kabupaten", "jumlah": 130000000},
      {"sumber": "Pendapatan Asli Desa (PADes)", "jumlah": 65000000}
    ],
    "rincian_belanja": [
      {"bidang": "Pelaksanaan Pembangunan Desa", "uraian": "Perbaikan jalan lingkungan dusun, normalisasi irigasi, drainase, PMT Posyandu, & sarana pendidikan", "anggaran": 685000000, "realisasi": 610500000},
      {"bidang": "Penyelenggaraan Pemerintahan Desa", "uraian": "Penghasilan tetap perangkat desa, operasional kantor desa, & layanan administrasi kependudukan", "anggaran": 545000000, "realisasi": 492000000},
      {"bidang": "Pemberdayaan Masyarakat Desa", "uraian": "Pelatihan pemasaran digital UMKM, program ketahanan pangan kelompok tani, & digitalisasi SIDESA", "anggaran": 217500000, "realisasi": 188000000},
      {"bidang": "Pembinaan Kemasyarakatan", "uraian": "Pembinaan Karang Taruna, kegiatan keagamaan, ketertiban Linmas, & fasilitas olahraga desa", "anggaran": 195000000, "realisasi": 172000000},
      {"bidang": "Penanggulangan Bencana, Darurat & Mendesak", "uraian": "Penyaluran Bantuan Langsung Tunai (BLT) Desa & dana tanggap darurat bencana", "anggaran": 150000000, "realisasi": 135000000}
    ]
  }'::jsonb,
  now()
)
ON CONFLICT (key) DO UPDATE SET
  konten = EXCLUDED.konten,
  updated_at = now();

-- 2. Seed Perangkat Desa
INSERT INTO perangkat_desa (nama, jabatan, urutan, foto_url) VALUES
  ('H. Ahmad Hidayat, S.IP', 'Kepala Desa', 1, 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80'),
  ('Dedi Kurniawan, S.E', 'Sekretaris Desa', 2, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80'),
  ('Siti Rohmah, S.Pd', 'Kaur Keuangan', 3, 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80'),
  ('Rudi Hartono', 'Kaur Tata Usaha & Umum', 4, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80'),
  ('Asep Saepudin', 'Kasi Pemerintahan', 5, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80'),
  ('Nengsih Rahayu', 'Kasi Kesejahteraan & Pelayanan', 6, 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80');

-- 3. Seed Layanan Surat Administrasi
INSERT INTO layanan_surat (nama_surat, deskripsi, persyaratan, alur, estimasi_waktu) VALUES
(
  'Surat Keterangan Usaha (SKU)',
  'Surat keterangan resmi untuk warga yang memiliki usaha mikro/kecil sebagai syarat pengajuan permodalan, KUR, atau izin usaha.',
  ARRAY['Fotokopi KTP Pemohon (1 lembar)', 'Fotokopi Kartu Keluarga (1 lembar)', 'Surat Pengantar RT/RW setempat', 'Foto lokasi/tempat usaha (opsional)'],
  'Bawa berkas ke loket pelayanan Kantor Desa -> Verifikasi data oleh Kasi Pelayanan -> Penandatanganan Kepala Desa -> Surat siap diambil.',
  '1 Hari Kerja'
),
(
  'Surat Keterangan Domisili',
  'Menerangkan alamat tempat tinggal resmi warga atau badan usaha yang berdomisili di wilayah Desa Karangresik.',
  ARRAY['Fotokopi KTP Pemohon', 'Fotokopi Kartu Keluarga', 'Surat Pengantar RT/RW'],
  'Serahkan berkas di Kantor Desa -> Petugas memeriksa kesesuaian data kependudukan -> Cetak dan pengesahan surat.',
  '30 Menit - 1 Hari Kerja'
),
(
  'Surat Pengantar Pembuatan KTP / KK',
  'Surat pengantar dari pemerintah desa untuk pengurusan perekaman e-KTP baru, pembaruan Kartu Keluarga, atau penggantian dokumen hilang.',
  ARRAY['Fotokopi Kartu Keluarga lama (untuk perubahan data)', 'Surat Pengantar RT/RW', 'Surat Kehilangan dari Kepolisian (khusus dokumen hilang)', 'Fotokopi Buku Nikah / Akta Kelahiran (jika ada penambahan anggota)'],
  'Datang ke Kantor Desa dengan berkas lengkap -> Pengisian formulir F-1.02 -> Pengesahan Kepala Desa -> Lanjut ke Kecamatan/Disdukcapil.',
  '1 Hari Kerja'
),
(
  'Surat Keterangan Tidak Mampu (SKTM)',
  'Surat keterangan bagi warga kurang mampu untuk keperluan keringanan biaya pendidikan, beasiswa, atau layanan kesehatan.',
  ARRAY['Fotokopi KTP Pemohon / Orang Tua', 'Fotokopi Kartu Keluarga', 'Surat Pengantar RT/RW diketahui Kepala Dusun'],
  'Pengajuan di loket pelayanan -> Verifikasi DTKS / data warga -> Penandatanganan Kepala Desa.',
  '1 Hari Kerja'
),
(
  'Surat Keterangan Kelahiran / Kematian',
  'Surat pengantar desa sebagai dasar penerbitan Akta Kelahiran atau Akta Kematian di Disdukcapil.',
  ARRAY['Surat Keterangan Lahir dari Bidan/RS atau Surat Keterangan Kematian', 'Fotokopi KTP Orang Tua / Pelapor & 2 Saksi', 'Fotokopi Kartu Keluarga', 'Fotokopi Buku Nikah (untuk kelahiran)'],
  'Serahkan berkas ke Kasi Pemerintahan -> Input data register desa -> Pengesahan Kepala Desa.',
  '1 Hari Kerja'
);

-- 4. Seed Direktori UMKM
INSERT INTO umkm (nama_usaha, pemilik, kategori, deskripsi, daftar_produk, kisaran_harga, jam_buka, no_wa, dusun, lat, lng, foto_url) VALUES
(
  'Warung Nasi Tutug Oncom Bu Cicih',
  'Ibu Cicih Kurniasih',
  'Kuliner',
  'Menyajikan nasi tutug oncom khas Sunda dengan sambal goang dadakan, ayam goreng kampung, dan aneka pepes hangat setiap hari.',
  'Nasi Tutug Oncom Komplit, Pepes Ikan Mas, Ayam Kampung Goreng, Teh Tawar Hangat',
  'Rp 15.000 - Rp 30.000',
  'Setiap Hari, 07.00 - 16.00 WIB',
  '6281234567801',
  'Dusun Karangresik Krajan',
  -7.304210,
  108.229450,
  'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80'
),
(
  'Keripik Singkong & Sale Pisang Berkah',
  'Bapak Ujang Suryana',
  'Kuliner',
  'Produksi rumahan oleh-oleh khas desa berbahan singkong dan pisang pilihan tanpa bahan pengawet. Menerima pesanan eceran maupun grosir.',
  'Keripik Singkong Balado, Keripik Original, Sale Pisang Gulung, Keripik Talas',
  'Rp 10.000 - Rp 45.000',
  'Senin - Sabtu, 08.00 - 17.00 WIB',
  '6281234567802',
  'Dusun Sukamaju',
  -7.306120,
  108.232180,
  'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=800&q=80'
),
(
  'Anyaman Bambu & Mendong Karya Mandiri',
  'Ibu Tuti Herawati',
  'Kerajinan',
  'Kerajinan tangan khas pengrajin lokal berupa besek bambu, tas mendong, tudung saji, dan dekorasi rumah bernuansa natural.',
  'Besek Bambu Hampers, Tas Anyaman Mendong, Keranjang Laundry, Tudung Saji',
  'Rp 12.000 - Rp 120.000',
  'Senin - Sabtu, 08.00 - 16.30 WIB',
  '6281234567803',
  'Dusun Sindangsari',
  -7.302890,
  108.234120,
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80'
),
(
  'Toko Kelontong & Sembako Barokah',
  'Bapak Hendra Wijaya',
  'Kelontong',
  'Menyediakan kebutuhan pokok harian, beras lokal Karangresik, gas LPG 3kg, air galon, serta layanan antar gratis sekitar dusun.',
  'Beras Lokal 5kg/10kg, Minyak Goreng, Telur Ayam, Gas LPG, Air Galon',
  'Rp 5.000 - Rp 150.000',
  'Setiap Hari, 06.00 - 21.00 WIB',
  '6281234567804',
  'Dusun Mekarwangi',
  -7.307540,
  108.227910,
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
),
(
  'Bengkel Motor & Las Listrik Kang Dani',
  'Dani Ramdani',
  'Jasa',
  'Melayani servis berkala sepeda motor, ganti oli, tambal ban tubeless, serta pembuatan pagar dan kanopi besi.',
  'Servis Ringan Motor, Ganti Oli & Sparepart, Tambal Ban, Jasa Las Pagar/Teralis',
  'Rp 15.000 - Rp 250.000',
  'Senin - Minggu, 08.00 - 17.30 WIB',
  '6281234567805',
  'Dusun Karangresik Krajan',
  -7.305320,
  108.230890,
  'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80'
);

-- 5. Seed Fasilitas Umum (Fasum)
INSERT INTO fasum (nama, kategori, dusun, alamat, lat, lng) VALUES
  ('Kantor Kepala Desa Karangresik', 'Pemerintahan', 'Dusun Karangresik Krajan', 'Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis 46175', -7.176389, 108.163889),
  ('Polsek Jamanis', 'Pemerintahan', 'Dusun Karangresik Krajan', 'Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis', -7.175950, 108.164520),
  ('Masjid Jami Al-Ikhlas Karangresik', 'Ibadah', 'Dusun Karangresik Krajan', 'Jl. Raya Jamanis RT 02 RW 01, Karangresik', -7.175480, 108.163450),
  ('SDN 1 Karangresik', 'Pendidikan', 'Dusun Sukamaju', 'Jl. Pendidikan, Desa Karangresik, Kec. Jamanis', -7.177250, 108.164920),
  ('Puskesmas Pembantu (Pustu) Karangresik', 'Kesehatan', 'Dusun Sindangsari', 'Jl. Kesehatan RT 01 RW 03, Karangresik', -7.175120, 108.165650),
  ('Lapangan Olahraga Karangresik', 'Olahraga', 'Dusun Mekarwangi', 'Kompleks Pemuda Desa Karangresik, Kec. Jamanis', -7.177850, 108.162420);

-- 6. Seed Berita & Kegiatan
INSERT INTO berita (judul, slug, kategori, konten, gambar_url, is_published, created_at) VALUES
(
  'Peluncuran Portal Digital SIDESA Karangresik untuk Kemudahan Layanan Warga',
  'peluncuran-portal-digital-sidesa-karangresik',
  'Pengumuman',
  'Pemerintah Desa Karangresik secara resmi meluncurkan Sistem Informasi Digital Desa (SIDESA KARANGRESIK) sebagai upaya modernisasi pelayanan publik dan transparansi informasi desa.

Melalui portal ini, warga dapat memeriksa persyaratan pembuatan surat administrasi sebelum datang ke Kantor Desa, melihat peta interaktif fasilitas umum, memantau ringkasan APBDes, serta mempromosikan produk UMKM lokal yang terhubung langsung ke WhatsApp pelaku usaha.

Kepala Desa Karangresik berharap kehadiran SIDESA dapat mempercepat arus informasi antara pemerintah desa dan masyarakat serta membuka peluang pasar lebih luas bagi para pelaku usaha mikro di seluruh dusun.',
  NULL,
  true,
  now() - interval '2 days'
),
(
  'Kerja Bakti Massal Jumat Bersih & Normalisasi Saluran Irigasi Dusun Sukamaju',
  'kerja-bakti-massal-jumat-bersih-dusun-sukamaju',
  'Kegiatan',
  'Ratusan warga Dusun Sukamaju bersama perangkat desa dan karang taruna melaksanakan kegiatan Jumat Bersih dengan fokus pembersihan saluran irigasi pertanian serta pemangkasan ranting pohon di sepanjang jalan desa.

Kegiatan ini bertujuan menjaga kelancaran aliran air menuju area persawahan warga sekaligus mengantisipasi genangan air saat curah hujan meningkat.

Antusiasme warga terlihat sejak pukul 07.00 WIB. Setelah kegiatan selesai, warga berkumpul di balai dusun untuk ramah tamah dan membahas jadwal ronda malam bulanan.',
  NULL,
  true,
  now() - interval '6 days'
),
(
  'Pelatihan Pemasaran Digital dan Foto Produk bagi Pelaku UMKM Karangresik',
  'pelatihan-pemasaran-digital-umkm-karangresik',
  'Ekonomi',
  'Sebanyak 35 pelaku UMKM dari empat dusun di Desa Karangresik mengikuti pelatihan pemasaran digital dan teknik pengambilan foto produk menggunakan ponsel pintar yang digelar di Aula Kantor Desa.

Para peserta dibimbing cara membuat katalog produk yang menarik, menentukan harga jual yang kompetitif, serta memanfaatkan fitur katalog UMKM di website SIDESA KARANGRESIK untuk menerima pesanan langsung melalui WhatsApp.

Ke depan, pemerintah desa berkomitmen melakukan pendampingan berkala termasuk pengurusan Nomor Induk Berusaha (NIB) dan sertifikasi halal bagi produk kuliner lokal.',
  NULL,
  true,
  now() - interval '12 days'
)
ON CONFLICT (slug) DO NOTHING;


-- 7. Seed Agenda & Jadwal Kegiatan Desa
INSERT INTO agenda (judul, kategori, tanggal, waktu, lokasi, deskripsi) VALUES
  ('Posyandu Balita & Lansia Dusun Krajan', 'Kesehatan', CURRENT_DATE + 3, '08.30 - 11.30 WIB', 'Balai Dusun Karangresik Krajan', 'Pemeriksaan rutin balita, imunisasi, pemberian PMT, dan cek tekanan darah lansia.'),
  ('Musyawarah Desa (Musdes) Rencana Kerja Pembangunan', 'Pemerintahan', CURRENT_DATE + 7, '09.00 - 12.00 WIB', 'Aula Kantor Desa Karangresik', 'Pembahasan prioritas pembangunan infrastruktur dan pemberdayaan UMKM tahun berjalan.'),
  ('Kerja Bakti Jumat Bersih Serentak 4 Dusun', 'Kegiatan', CURRENT_DATE + 10, '07.00 - 10.00 WIB', 'Lingkungan RT/RW Masing-masing', 'Pembersihan saluran drainase, bahu jalan desa, dan area fasilitas umum.'),
  ('Penyaluran Bantuan Langsung Tunai (BLT) Desa', 'Bantuan', CURRENT_DATE + 14, '08.30 - 13.00 WIB', 'Kantor Kepala Desa Karangresik', 'Warga penerima manfaat harap membawa KTP asli dan fotokopi Kartu Keluarga.');

-- 8. Seed Kontak Penting & Darurat Desa
INSERT INTO kontak_penting (nama, jabatan_instansi, kategori, no_telp, no_wa, keterangan, urutan) VALUES
  ('Pelayanan Kantor Desa', 'Kantor Desa Karangresik', 'Pelayanan', '0265334512', '6281234567900', 'Informasi surat menyurat & layanan administrasi warga', 1),
  ('Bidan Desa / Pustu Karangresik', 'Layanan Kesehatan Desa', 'Kesehatan', '081234567901', '6281234567901', 'Konsultasi kesehatan ibu & anak, jadwal Posyandu', 2),
  ('Ambulans Siaga Desa', 'Layanan Darurat Medis 24 Jam', 'Darurat', '081234567902', '6281234567902', 'Siaga antar pasien rujukan rumah sakit untuk warga desa', 3),
  ('Babinsa Desa Karangresik', 'Koramil / Keamanan Wilayah', 'Keamanan', '081234567903', '6281234567903', 'Koordinasi keamanan lingkungan dan tanggap bencana', 4),
  ('Bhabinkamtibmas Karangresik', 'Polsek / Ketertiban Umum', 'Keamanan', '081234567904', '6281234567904', 'Laporan gangguan kamtibmas dan pengamanan kegiatan warga', 5),
  ('Pemadam Kebakaran & BPBD', 'Panggilan Darurat Daerah', 'Darurat', '112', NULL, 'Nomor darurat kebakaran, pohon tumbang, dan bencana alam', 6);

-- 9. Seed Galeri Dokumentasi Desa
INSERT INTO galeri (judul, kategori, keterangan, foto_url, tanggal) VALUES
  ('Hamparan Persawahan & Alam Asri Desa Karangresik', 'Potensi Desa', 'Pemandangan area pertanian produktif warga di wilayah utara desa.', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80', CURRENT_DATE - 10),
  ('Musyawarah & Rembug Warga di Balai Desa', 'Kegiatan', 'Pertemuan perangkat desa bersama perwakilan tokoh masyarakat 4 dusun.', 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=900&q=80', CURRENT_DATE - 7),
  ('Perbaikan Infrastruktur Jalan & Drainase Dusun', 'Pembangunan', 'Peningkatan akses jalan lingkungan untuk mendukung mobilitas warga.', 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80', CURRENT_DATE - 4),
  ('Bazar Produk Olahan & Hasil Bumi UMKM Karangresik', 'UMKM', 'Pameran produk unggulan kuliner dan kerajinan warga desa.', 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=900&q=80', CURRENT_DATE - 1);
