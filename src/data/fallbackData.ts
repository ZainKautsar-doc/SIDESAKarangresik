import type {
  Agenda,
  Berita,
  Fasum,
  GaleriItem,
  InfoApbdes,
  InfoDemografi,
  InfoIdentitas,
  InfoProfil,
  KontakPenting,
  LayananSurat,
  PerangkatDesa,
  Umkm,
} from '../types/database';

export const FALLBACK_IDENTITAS: InfoIdentitas = {
  nama_desa: 'Desa Karangresik',
  kecamatan: 'Kec. Jamanis',
  kabupaten: 'Kab. Tasikmalaya',
  alamat:
    'Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis, Kab. Tasikmalaya, Jawa Barat 46175',
  email: 'pemdes@karangresik.desa.id',
  telepon: '(0265) 334512',
  jam_kerja: 'Senin - Jumat, 08.00 - 15.00 WIB',
  logo_url: '/images/desa/logo-kab-tasik.svg',
  hero_urls: [],
};

export const FALLBACK_PROFIL: InfoProfil = {
  sejarah:
    'Desa Karangresik pada awalnya merupakan bagian dari wilayah Desa Geresik yang kemudian dimekarkan pada tahun 1983 seiring bertambah padatnya populasi penduduk, guna mempermudah tata kelola pemerintahan dan pelayanan masyarakat. Wilayah Desa Karangresik terletak di sebelah timur Desa Geresik yang dibatasi oleh sebagian Sungai Ciupih dan Jalan Ciawi–Gombong, dengan kode wilayah Kemendagri 32.06.35.2008 serta kode pos 46175.\n\nPada awal berdirinya, Pemerintahan Desa Karangresik dipimpin oleh Bapak Asep Dedi (1983). Adapun susunan Kepala Desa Karangresik dari masa ke masa yaitu: Bapak Asep Dedi (1983), Bapak Umar Yani/Pjs (1986), Bapak Ajengan A. Mumu (1987), Bapak Dedi/Pjs (2000), Bapak Ridwan Muchtar (2001), Bapak Agus/Pjs (2006), Bapak Utang Saepuloh (2007), Bapak Agus/Pjs (2018), dan Bapak Ade Rojak (2019–sekarang). Masyarakat Desa Karangresik dikenal memiliki jiwa religius, kepekaan sosial tinggi, serta menjunjung musyawarah mufakat dalam kehidupan bermasyarakat.',
  visi: 'Terwujudnya Desa Karangresik yang Maju, Mandiri, Transparan, dan Sejahtera Berbasis Pemberdayaan Masyarakat dan Digitalisasi Layanan.',
  misi: [
    'Meningkatkan kualitas dan kecepatan pelayanan administrasi publik berbasis sistem informasi digital.',
    'Mendorong pertumbuhan ekonomi kerakyatan melalui penguatan daya saing UMKM dan produk unggulan lokal.',
    'Mewujudkan tata kelola pemerintahan desa yang transparan, akuntabel, dan partisipatif.',
    'Meningkatkan kualitas infrastruktur lingkungan, pendidikan, serta kesehatan masyarakat secara merata.',
  ],
  luas_wilayah: '7 Dusun • 7 RW • 24 RT (Kode Kemendagri 32.06.35.2008)',
  batas_utara: 'Desa Margamulya, Kec. Sukaresik',
  batas_selatan: 'Desa Karangmulya, Kec. Jamanis (Sungai Cijayanti)',
  batas_timur: 'Desa Margamulya, Kec. Sukaresik',
  batas_barat: 'Desa Geresik, Kec. Jamanis (Sungai Ciupih & Jl. Ciawi–Gombong)',
};

export const FALLBACK_DEMOGRAFI: InfoDemografi = {
  tahun: '2025',
  total_penduduk: 5459,
  total_kk: 1721,
  laki_laki: 2836,
  perempuan: 2623,
  dusun: [
    { nama: 'Dusun Langkob Girang', jumlah: 448 },
    { nama: 'Dusun Gereba Kidul', jumlah: 627 },
    { nama: 'Dusun Gandok', jumlah: 665 },
    { nama: 'Dusun Langkob Wetan', jumlah: 720 },
    { nama: 'Dusun Sukaroya', jumlah: 1015 },
    { nama: 'Dusun Ciomas', jumlah: 770 },
    { nama: 'Dusun Pangkalan', jumlah: 1214 },
  ],
};

export const FALLBACK_APBDES: InfoApbdes = {
  tahun: '2026',
  pendapatan: 1845000000,
  belanja: 1792500000,
  pembiayaan: 52500000,
  infografis_url: '',
  rincian_pendapatan: [
    { sumber: 'Dana Desa (DD)', jumlah: 985000000 },
    { sumber: 'Alokasi Dana Desa (ADD)', jumlah: 520000000 },
    { sumber: 'Bagi Hasil Pajak & Retribusi Daerah (BHPRD)', jumlah: 145000000 },
    { sumber: 'Bantuan Keuangan Provinsi / Kabupaten', jumlah: 130000000 },
    { sumber: 'Pendapatan Asli Desa (PADes)', jumlah: 65000000 },
  ],
  rincian_belanja: [
    {
      bidang: 'Pelaksanaan Pembangunan Desa',
      uraian:
        'Perbaikan jalan lingkungan dusun, normalisasi irigasi, drainase, PMT Posyandu, & sarana pendidikan',
      anggaran: 685000000,
      realisasi: 610500000,
    },
    {
      bidang: 'Penyelenggaraan Pemerintahan Desa',
      uraian:
        'Penghasilan tetap perangkat desa, operasional kantor desa, & layanan administrasi kependudukan',
      anggaran: 545000000,
      realisasi: 492000000,
    },
    {
      bidang: 'Pemberdayaan Masyarakat Desa',
      uraian:
        'Pelatihan pemasaran digital UMKM, program ketahanan pangan kelompok tani, & digitalisasi SIDESA',
      anggaran: 217500000,
      realisasi: 188000000,
    },
    {
      bidang: 'Pembinaan Kemasyarakatan',
      uraian:
        'Pembinaan Karang Taruna, kegiatan keagamaan, ketertiban Linmas, & fasilitas olahraga desa',
      anggaran: 195000000,
      realisasi: 172000000,
    },
    {
      bidang: 'Penanggulangan Bencana, Darurat & Mendesak',
      uraian:
        'Penyaluran Bantuan Langsung Tunai (BLT) Desa & dana tanggap darurat bencana',
      anggaran: 150000000,
      realisasi: 135000000,
    },
  ],
};

export const FALLBACK_PERANGKAT: PerangkatDesa[] = [
  {
    id: 'fallback-perangkat-1',
    nama: 'Ade Rojak',
    jabatan: 'Kepala Desa',
    urutan: 1,
    foto_url: '/images/desa/kades-ade-rojak.jpeg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-2',
    nama: 'Abdurrahman Hassan, S.Pd.I',
    jabatan: 'Sekretaris Desa',
    urutan: 2,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-3',
    nama: 'Nurul Seha, S.Pd',
    jabatan: 'Kaur Tata Usaha & Umum',
    urutan: 3,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-4',
    nama: 'Gita Surya Gandara, S.T',
    jabatan: 'Kaur Perencanaan',
    urutan: 4,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-5',
    nama: 'Qarina Husna Tsania, A.Md',
    jabatan: 'Kaur Keuangan',
    urutan: 5,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-6',
    nama: 'Ade Qodariah',
    jabatan: 'Kasi Pelayanan',
    urutan: 6,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-7',
    nama: 'Muhammad Prasetyo',
    jabatan: 'Kasi Pemerintahan',
    urutan: 7,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-8',
    nama: 'Wawan',
    jabatan: 'Kasi Kesejahteraan',
    urutan: 8,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-9',
    nama: 'Yayan Hendrayana',
    jabatan: 'Kepala Wilayah Langkob Girang',
    urutan: 9,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-10',
    nama: 'Dadi Dirgansyah',
    jabatan: 'Kepala Wilayah Gereba Kidul',
    urutan: 10,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-11',
    nama: 'Hisyam Abdul Syakur, S.M',
    jabatan: 'Kepala Wilayah Gandok',
    urutan: 11,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-12',
    nama: 'Angga Januari',
    jabatan: 'Kepala Wilayah Langkob Wetan',
    urutan: 12,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-13',
    nama: 'H. Ade Kurniawan',
    jabatan: 'Kepala Wilayah Sukaroya',
    urutan: 13,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-14',
    nama: 'Enok Sukaesih',
    jabatan: 'Kepala Wilayah Ciomas',
    urutan: 14,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'fallback-perangkat-15',
    nama: 'Ai Heni Susilawati',
    jabatan: 'Kepala Wilayah Pangkalan',
    urutan: 15,
    foto_url: '/images/desa/perangkat-default.jpg',
    created_at: '2025-01-01T00:00:00Z',
  },
];

export const FALLBACK_UMKM: Umkm[] = [
  {
    id: 'fallback-umkm-1',
    nama_usaha: 'Warung Nasi Tutug Oncom Bu Cicih',
    pemilik: 'Ibu Cicih Kurniasih',
    kategori: 'Kuliner',
    deskripsi:
      'Menyajikan nasi tutug oncom khas Sunda dengan sambal goang dadakan, ayam goreng kampung, dan aneka pepes hangat setiap hari.',
    daftar_produk:
      'Nasi Tutug Oncom Komplit, Pepes Ikan Mas, Ayam Kampung Goreng, Teh Tawar Hangat',
    kisaran_harga: 'Rp 15.000 - Rp 30.000',
    jam_buka: 'Setiap Hari, 07.00 - 16.00 WIB',
    no_wa: '6281234567801',
    dusun: 'Dusun Karangresik Krajan',
    lat: -7.17582,
    lng: 108.16312,
    foto_url:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-01-10T00:00:00Z',
  },
  {
    id: 'fallback-umkm-2',
    nama_usaha: 'Keripik Singkong & Sale Pisang Berkah',
    pemilik: 'Bapak Ujang Suryana',
    kategori: 'Kuliner',
    deskripsi:
      'Produksi rumahan oleh-oleh khas desa berbahan singkong dan pisang pilihan tanpa bahan pengawet. Menerima pesanan eceran maupun grosir.',
    daftar_produk:
      'Keripik Singkong Balado, Keripik Original, Sale Pisang Gulung, Keripik Talas',
    kisaran_harga: 'Rp 10.000 - Rp 45.000',
    jam_buka: 'Senin - Sabtu, 08.00 - 17.00 WIB',
    no_wa: '6281234567802',
    dusun: 'Dusun Sukamaju',
    lat: -7.17745,
    lng: 108.16525,
    foto_url:
      'https://images.unsplash.com/photo-1621447504864-d8686e12698c?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-01-11T00:00:00Z',
  },
  {
    id: 'fallback-umkm-3',
    nama_usaha: 'Anyaman Bambu & Mendong Karya Mandiri',
    pemilik: 'Ibu Tuti Herawati',
    kategori: 'Kerajinan',
    deskripsi:
      'Kerajinan tangan khas pengrajin lokal berupa besek bambu, tas mendong, tudung saji, dan dekorasi rumah bernuansa natural.',
    daftar_produk:
      'Besek Bambu Hampers, Tas Anyaman Mendong, Keranjang Laundry, Tudung Saji',
    kisaran_harga: 'Rp 12.000 - Rp 120.000',
    jam_buka: 'Senin - Sabtu, 08.00 - 16.30 WIB',
    no_wa: '6281234567803',
    dusun: 'Dusun Sindangsari',
    lat: -7.17465,
    lng: 108.16612,
    foto_url:
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-01-12T00:00:00Z',
  },
  {
    id: 'fallback-umkm-4',
    nama_usaha: 'Toko Kelontong & Sembako Barokah',
    pemilik: 'Bapak Hendra Wijaya',
    kategori: 'Kelontong',
    deskripsi:
      'Menyediakan kebutuhan pokok harian, beras lokal Karangresik, gas LPG 3kg, air galon, serta layanan antar gratis sekitar dusun.',
    daftar_produk:
      'Beras Lokal 5kg/10kg, Minyak Goreng, Telur Ayam, Gas LPG, Air Galon',
    kisaran_harga: 'Rp 5.000 - Rp 150.000',
    jam_buka: 'Setiap Hari, 06.00 - 21.00 WIB',
    no_wa: '6281234567804',
    dusun: 'Dusun Mekarwangi',
    lat: -7.17821,
    lng: 108.16195,
    foto_url:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-01-13T00:00:00Z',
  },
  {
    id: 'fallback-umkm-5',
    nama_usaha: 'Bengkel Motor & Las Listrik Kang Dani',
    pemilik: 'Dani Ramdani',
    kategori: 'Jasa',
    deskripsi:
      'Melayani servis berkala sepeda motor, ganti oli, tambal ban tubeless, serta pembuatan pagar dan kanopi besi.',
    daftar_produk:
      'Servis Ringan Motor, Ganti Oli & Sparepart, Tambal Ban, Jasa Las Pagar/Teralis',
    kisaran_harga: 'Rp 15.000 - Rp 250.000',
    jam_buka: 'Senin - Minggu, 08.00 - 17.30 WIB',
    no_wa: '6281234567805',
    dusun: 'Dusun Karangresik Krajan',
    lat: -7.17695,
    lng: 108.16445,
    foto_url:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-01-14T00:00:00Z',
  },
];

export const FALLBACK_FASUM: Fasum[] = [
  {
    id: 'fallback-fasum-1',
    nama: 'Kantor Kepala Desa Karangresik',
    kategori: 'Pemerintahan',
    dusun: 'Dusun Karangresik Krajan',
    alamat: 'Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis 46175',
    lat: -7.176389,
    lng: 108.163889,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fallback-fasum-6',
    nama: 'Polsek Jamanis',
    kategori: 'Pemerintahan',
    dusun: 'Dusun Karangresik Krajan',
    alamat: 'Jl. Raya Jamanis, Desa Karangresik, Kec. Jamanis',
    lat: -7.17595,
    lng: 108.16452,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fallback-fasum-2',
    nama: 'Masjid Jami Al-Ikhlas Karangresik',
    kategori: 'Ibadah',
    dusun: 'Dusun Karangresik Krajan',
    alamat: 'Jl. Raya Jamanis RT 02 RW 01, Karangresik',
    lat: -7.17548,
    lng: 108.16345,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fallback-fasum-3',
    nama: 'SDN 1 Karangresik',
    kategori: 'Pendidikan',
    dusun: 'Dusun Sukamaju',
    alamat: 'Jl. Pendidikan, Desa Karangresik, Kec. Jamanis',
    lat: -7.17725,
    lng: 108.16492,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fallback-fasum-4',
    nama: 'Puskesmas Pembantu (Pustu) Karangresik',
    kategori: 'Kesehatan',
    dusun: 'Dusun Sindangsari',
    alamat: 'Jl. Kesehatan RT 01 RW 03, Karangresik',
    lat: -7.17512,
    lng: 108.16565,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fallback-fasum-5',
    nama: 'Lapangan Olahraga Karangresik',
    kategori: 'Olahraga',
    dusun: 'Dusun Mekarwangi',
    alamat: 'Kompleks Pemuda Desa Karangresik, Kec. Jamanis',
    lat: -7.17785,
    lng: 108.16242,
    created_at: '2026-01-01T00:00:00Z',
  },
];

export const FALLBACK_LAYANAN: LayananSurat[] = [
  {
    id: 'fallback-layanan-1',
    nama_surat: 'Surat Keterangan Usaha (SKU)',
    deskripsi:
      'Surat keterangan resmi untuk warga yang memiliki usaha mikro/kecil sebagai syarat pengajuan permodalan, KUR, atau izin usaha.',
    persyaratan: [
      'Fotokopi KTP Pemohon (1 lembar)',
      'Fotokopi Kartu Keluarga (1 lembar)',
      'Surat Pengantar RT/RW setempat',
      'Foto lokasi/tempat usaha (opsional)',
    ],
    alur: 'Bawa berkas ke loket pelayanan Kantor Desa → Verifikasi data oleh Kasi Pelayanan → Penandatanganan Kepala Desa → Surat siap diambil.',
    estimasi_waktu: '1 Hari Kerja',
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'fallback-layanan-2',
    nama_surat: 'Surat Keterangan Domisili',
    deskripsi:
      'Menerangkan alamat tempat tinggal resmi warga atau badan usaha yang berdomisili di wilayah Desa Karangresik.',
    persyaratan: [
      'Fotokopi KTP Pemohon',
      'Fotokopi Kartu Keluarga',
      'Surat Pengantar RT/RW',
    ],
    alur: 'Serahkan berkas di Kantor Desa → Petugas memeriksa kesesuaian data kependudukan → Cetak dan pengesahan surat.',
    estimasi_waktu: '30 Menit - 1 Hari Kerja',
    created_at: '2026-01-02T00:00:00Z',
  },
  {
    id: 'fallback-layanan-3',
    nama_surat: 'Surat Pengantar Pembuatan KTP / KK',
    deskripsi:
      'Surat pengantar dari pemerintah desa untuk pengurusan perekaman e-KTP baru, pembaruan Kartu Keluarga, atau penggantian dokumen hilang.',
    persyaratan: [
      'Fotokopi Kartu Keluarga lama (untuk perubahan data)',
      'Surat Pengantar RT/RW',
      'Surat Kehilangan dari Kepolisian (khusus dokumen hilang)',
      'Fotokopi Buku Nikah / Akta Kelahiran (jika ada penambahan anggota)',
    ],
    alur: 'Datang ke Kantor Desa dengan berkas lengkap → Pengisian formulir F-1.02 → Pengesahan Kepala Desa → Lanjut ke Kecamatan/Disdukcapil.',
    estimasi_waktu: '1 Hari Kerja',
    created_at: '2026-01-03T00:00:00Z',
  },
  {
    id: 'fallback-layanan-4',
    nama_surat: 'Surat Keterangan Tidak Mampu (SKTM)',
    deskripsi:
      'Surat keterangan bagi warga kurang mampu untuk keperluan keringanan biaya pendidikan, beasiswa, atau layanan kesehatan.',
    persyaratan: [
      'Fotokopi KTP Pemohon / Orang Tua',
      'Fotokopi Kartu Keluarga',
      'Surat Pengantar RT/RW diketahui Kepala Dusun',
    ],
    alur: 'Pengajuan di loket pelayanan → Verifikasi DTKS / data warga → Penandatanganan Kepala Desa.',
    estimasi_waktu: '1 Hari Kerja',
    created_at: '2026-01-04T00:00:00Z',
  },
  {
    id: 'fallback-layanan-5',
    nama_surat: 'Surat Keterangan Kelahiran / Kematian',
    deskripsi:
      'Surat pengantar desa sebagai dasar penerbitan Akta Kelahiran atau Akta Kematian di Disdukcapil.',
    persyaratan: [
      'Surat Keterangan Lahir dari Bidan/RS atau Surat Keterangan Kematian',
      'Fotokopi KTP Orang Tua / Pelapor & 2 Saksi',
      'Fotokopi Kartu Keluarga',
      'Fotokopi Buku Nikah (untuk kelahiran)',
    ],
    alur: 'Serahkan berkas ke Kasi Pemerintahan → Input data register desa → Pengesahan Kepala Desa.',
    estimasi_waktu: '1 Hari Kerja',
    created_at: '2026-01-05T00:00:00Z',
  },
];

export const FALLBACK_BERITA: Berita[] = [
  {
    id: 'fallback-berita-1',
    judul:
      'Peluncuran Portal Digital SIDESA Karangresik untuk Kemudahan Layanan Warga',
    slug: 'peluncuran-portal-digital-sidesa-karangresik',
    kategori: 'Pengumuman',
    konten:
      'Pemerintah Desa Karangresik secara resmi meluncurkan Sistem Informasi Digital Desa (SIDESA KARANGRESIK) sebagai upaya modernisasi pelayanan publik dan transparansi informasi desa.\n\nMelalui portal ini, warga dapat memeriksa persyaratan pembuatan surat administrasi sebelum datang ke Kantor Desa, melihat peta interaktif fasilitas umum, memantau ringkasan APBDes, serta mempromosikan produk UMKM lokal yang terhubung langsung ke WhatsApp pelaku usaha.\n\nKepala Desa Karangresik berharap kehadiran SIDESA dapat mempercepat arus informasi antara pemerintah desa dan masyarakat serta membuka peluang pasar lebih luas bagi para pelaku usaha mikro di seluruh dusun.',
    gambar_url:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
    is_published: true,
    created_at: '2026-12-13T08:00:00Z',
  },
  {
    id: 'fallback-berita-2',
    judul:
      'Kerja Bakti Massal Jumat Bersih & Normalisasi Saluran Irigasi Dusun Sukamaju',
    slug: 'kerja-bakti-massal-jumat-bersih-dusun-sukamaju',
    kategori: 'Kegiatan',
    konten:
      'Ratusan warga Dusun Sukamaju bersama perangkat desa dan karang taruna melaksanakan kegiatan Jumat Bersih dengan fokus pembersihan saluran irigasi pertanian serta pemangkasan ranting pohon di sepanjang jalan desa.\n\nKegiatan ini bertujuan menjaga kelancaran aliran air menuju area persawahan warga sekaligus mengantisipasi genangan air saat curah hujan meningkat.\n\nAntusiasme warga terlihat sejak pukul 07.00 WIB. Setelah kegiatan selesai, warga berkumpul di balai dusun untuk ramah tamah dan membahas jadwal ronda malam bulanan.',
    gambar_url:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
    is_published: true,
    created_at: '2026-12-09T09:30:00Z',
  },
  {
    id: 'fallback-berita-3',
    judul:
      'Pelatihan Pemasaran Digital dan Foto Produk bagi Pelaku UMKM Karangresik',
    slug: 'pelatihan-pemasaran-digital-umkm-karangresik',
    kategori: 'Ekonomi',
    konten:
      'Sebanyak 35 pelaku UMKM dari empat dusun di Desa Karangresik mengikuti pelatihan pemasaran digital dan teknik pengambilan foto produk menggunakan ponsel pintar yang digelar di Aula Kantor Desa.\n\nPara peserta dibimbing cara membuat katalog produk yang menarik, menentukan harga jual yang kompetitif, serta memanfaatkan fitur katalog UMKM di website SIDESA KARANGRESIK untuk menerima pesanan langsung melalui WhatsApp.\n\nKe depan, pemerintah desa berkomitmen melakukan pendampingan berkala termasuk pengurusan Nomor Induk Berusaha (NIB) dan sertifikasi halal bagi produk kuliner lokal.',
    gambar_url:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80',
    is_published: true,
    created_at: '2026-12-03T10:15:00Z',
  },
];

export const FALLBACK_AGENDA: Agenda[] = [
  {
    id: 'fallback-agenda-1',
    judul: 'Posyandu Balita & Lansia Dusun Krajan',
    kategori: 'Kesehatan',
    tanggal: '2026-12-20',
    waktu: '08.30 - 11.30 WIB',
    lokasi: 'Balai Dusun Karangresik Krajan',
    deskripsi:
      'Pemeriksaan rutin balita, imunisasi, pemberian PMT, dan cek tekanan darah lansia.',
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-agenda-2',
    judul: 'Musyawarah Desa (Musdes) Rencana Kerja Pembangunan',
    kategori: 'Pemerintahan',
    tanggal: '2026-12-24',
    waktu: '09.00 - 12.00 WIB',
    lokasi: 'Aula Kantor Desa Karangresik',
    deskripsi:
      'Pembahasan prioritas pembangunan infrastruktur dan pemberdayaan UMKM tahun berjalan.',
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-agenda-3',
    judul: 'Kerja Bakti Jumat Bersih Serentak 4 Dusun',
    kategori: 'Kegiatan',
    tanggal: '2026-12-27',
    waktu: '07.00 - 10.00 WIB',
    lokasi: 'Lingkungan RT/RW Masing-masing',
    deskripsi:
      'Pembersihan saluran drainase, bahu jalan desa, dan area fasilitas umum.',
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-agenda-4',
    judul: 'Penyaluran Bantuan Langsung Tunai (BLT) Desa',
    kategori: 'Bantuan',
    tanggal: '2026-12-30',
    waktu: '08.30 - 13.00 WIB',
    lokasi: 'Kantor Kepala Desa Karangresik',
    deskripsi:
      'Warga penerima manfaat harap membawa KTP asli dan fotokopi Kartu Keluarga.',
    created_at: '2026-12-01T00:00:00Z',
  },
];

export const FALLBACK_GALERI: GaleriItem[] = [
  {
    id: 'fallback-galeri-1',
    judul: 'Hamparan Persawahan & Alam Asri Desa Karangresik',
    kategori: 'Potensi Desa',
    keterangan: 'Pemandangan area pertanian produktif warga di wilayah utara desa.',
    foto_url:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    tanggal: '2026-12-01',
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-galeri-2',
    judul: 'Musyawarah & Rembug Warga di Balai Desa',
    kategori: 'Kegiatan',
    keterangan: 'Pertemuan perangkat desa bersama perwakilan tokoh masyarakat 4 dusun.',
    foto_url:
      'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=900&q=80',
    tanggal: '2026-12-05',
    created_at: '2026-12-05T00:00:00Z',
  },
  {
    id: 'fallback-galeri-3',
    judul: 'Perbaikan Infrastruktur Jalan & Drainase Dusun',
    kategori: 'Pembangunan',
    keterangan: 'Peningkatan akses jalan lingkungan untuk mendukung mobilitas warga.',
    foto_url:
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80',
    tanggal: '2026-12-08',
    created_at: '2026-12-08T00:00:00Z',
  },
  {
    id: 'fallback-galeri-4',
    judul: 'Bazar Produk Olahan & Hasil Bumi UMKM Karangresik',
    kategori: 'UMKM',
    keterangan: 'Pameran produk unggulan kuliner dan kerajinan warga desa.',
    foto_url:
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=900&q=80',
    tanggal: '2026-12-12',
    created_at: '2026-12-12T00:00:00Z',
  },
];

export const FALLBACK_KONTAK: KontakPenting[] = [
  {
    id: 'fallback-kontak-1',
    nama: 'Pelayanan Kantor Desa',
    jabatan_instansi: 'Kantor Desa Karangresik',
    kategori: 'Pelayanan',
    no_telp: '0265334512',
    no_wa: '6281234567900',
    keterangan: 'Informasi surat menyurat & layanan administrasi warga',
    urutan: 1,
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-kontak-2',
    nama: 'Bidan Desa / Pustu Karangresik',
    jabatan_instansi: 'Layanan Kesehatan Desa',
    kategori: 'Kesehatan',
    no_telp: '081234567901',
    no_wa: '6281234567901',
    keterangan: 'Konsultasi kesehatan ibu & anak, jadwal Posyandu',
    urutan: 2,
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-kontak-3',
    nama: 'Ambulans Siaga Desa',
    jabatan_instansi: 'Layanan Darurat Medis 24 Jam',
    kategori: 'Darurat',
    no_telp: '081234567902',
    no_wa: '6281234567902',
    keterangan: 'Siaga antar pasien rujukan rumah sakit untuk warga desa',
    urutan: 3,
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-kontak-4',
    nama: 'Babinsa Desa Karangresik',
    jabatan_instansi: 'Koramil / Keamanan Wilayah',
    kategori: 'Keamanan',
    no_telp: '081234567903',
    no_wa: '6281234567903',
    keterangan: 'Koordinasi keamanan lingkungan dan tanggap bencana',
    urutan: 4,
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-kontak-5',
    nama: 'Bhabinkamtibmas Karangresik',
    jabatan_instansi: 'Polsek / Ketertiban Umum',
    kategori: 'Keamanan',
    no_telp: '081234567904',
    no_wa: '6281234567904',
    keterangan: 'Laporan gangguan kamtibmas dan pengamanan kegiatan warga',
    urutan: 5,
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 'fallback-kontak-6',
    nama: 'Pemadam Kebakaran & BPBD',
    jabatan_instansi: 'Panggilan Darurat Daerah',
    kategori: 'Darurat',
    no_telp: '112',
    no_wa: null,
    keterangan: 'Nomor darurat kebakaran, pohon tumbang, dan bencana alam',
    urutan: 6,
    created_at: '2026-12-01T00:00:00Z',
  },
];
