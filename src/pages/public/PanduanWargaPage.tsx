import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  Download,
  FileText,
  Home,
  MapPin,
  Newspaper,
  Search,
  Smartphone,
  Store,
} from 'lucide-react';
import {
  GuideMockup,
  type GuideMockupId,
} from '../../components/guide/GuideMockups';
import { usePageMeta } from '../../hooks/usePageMeta';

interface CitizenGuideSection {
  id: string;
  title: string;
  summary: string;
  icon: typeof BookOpen;
  mockupId?: GuideMockupId;
  pageLink?: { label: string; to: string };
  steps: string[];
  tip?: string;
}

const CITIZEN_GUIDE_SECTIONS: CitizenGuideSection[] = [
  {
    id: 'mulai-beranda',
    title: '1. Membuka Portal & Menggunakan Pencarian Cepat',
    summary: 'Cara mengakses SIDESA Karangresik dari HP maupun komputer.',
    icon: Home,
    mockupId: 'warga-beranda',
    pageLink: { label: 'Buka Beranda', to: '/' },
    steps: [
      'Buka browser di HP/komputer (Chrome, Safari, atau browser bawaan) lalu kunjungi alamat https://desakarangresik.web.id atau pindai (scan) QR Code di Kantor Desa.',
      'Di bagian atas layar (nomor ①), gunakan menu navigasi untuk berpindah ke Profil, UMKM, Peta, Layanan Surat, Berita, Agenda, Galeri, atau Kontak.',
      'Geser ke bawah sedikit menuju kolom Pencarian Global (nomor ③) untuk mencari surat, UMKM, berita, atau lokasi fasilitas umum sekaligus.',
      'Klik salah satu dari 6 Pintasan Cepat (nomor ④) untuk langsung menuju layanan paling sering digunakan warga.',
    ],
    tip: 'Di HP, Anda bisa memasang website ini ke Layar Utama (Add to Home Screen) agar bisa dibuka seperti aplikasi biasa tanpa mengetik alamat lagi.',
  },
  {
    id: 'cek-layanan-surat',
    title: '2. Mengecek Syarat & Alur Layanan Surat Desa',
    summary: 'Siapkan berkas dari rumah agar pengurusan surat di Kantor Desa lebih cepat.',
    icon: FileText,
    mockupId: 'warga-layanan',
    pageLink: { label: 'Buka Layanan Surat', to: '/layanan' },
    steps: [
      'Masuk ke menu Layanan Surat. Ketik nama surat yang dicari pada kolom pencarian (nomor ①), misalnya "SKU", "SKTM", atau "Domisili".',
      'Baca daftar Persyaratan Berkas pada kartu surat (nomor ②) dan siapkan seluruh fotokopi/dokumen yang diminta sebelum berangkat ke Kantor Desa.',
      'Perhatikan Estimasi Waktu dan Alur Pengurusan (nomor ③) agar mengetahui langkah dari RT/RW hingga loket pelayanan desa.',
    ],
    tip: 'Pastikan datang pada jam operasional Kantor Desa yang tertera di Beranda atau halaman Kontak.',
  },
  {
    id: 'belanja-umkm',
    title: '3. Menjelajahi Direktori UMKM & Pesan via WhatsApp',
    summary: 'Temukan produk kuliner, kelontong, jasa, dan kerajinan warga Desa Karangresik.',
    icon: Store,
    mockupId: 'warga-umkm',
    pageLink: { label: 'Buka Direktori UMKM', to: '/umkm' },
    steps: [
      'Buka menu UMKM, lalu saring usaha berdasarkan Kategori atau Dusun (nomor ①), atau ketik nama produk di kotak pencarian.',
      'Lihat foto produk, kisaran harga, dan jam buka pada setiap kartu usaha (nomor ②).',
      'Klik tombol hijau "Pesan via WhatsApp" (nomor ③) untuk langsung terhubung ke chat WhatsApp pemilik usaha dengan pesan pembuka otomatis.',
    ],
  },
  {
    id: 'peta-desa',
    title: '4. Melihat & Mengunduh Peta Administrasi Desa',
    summary: 'Pelajari batas 7 kedusunan dan 20 lokasi sarana pendidikan, peribadatan, serta pemerintahan.',
    icon: MapPin,
    mockupId: 'warga-peta',
    pageLink: { label: 'Buka Peta Desa', to: '/peta' },
    steps: [
      'Buka menu Peta pada navigasi atas untuk melihat Peta Administrasi Desa Karangresik (Skala 1:20.000).',
      'Gunakan tombol Zoom In (+) / Zoom Out (-) atau klik gambar peta untuk membukanya dalam mode Layar Penuh (Fullscreen) dan menggeser detail wilayah.',
      'Klik tombol "Unduh Peta (HD)" di kanan atas jika ingin menyimpan atau mencetak peta resolusi tinggi.',
      'Gulir ke bawah peta untuk melihat daftar 7 Kedusunan serta legenda 20 sarana pendidikan, peribadatan, dan pemerintahan.',
    ],
  },
  {
    id: 'profil-transparansi',
    title: '5. Melihat Profil Desa, Demografi & Transparansi APBDes',
    summary: 'Informasi sejarah desa, perangkat desa, data penduduk, dan penggunaan anggaran.',
    icon: Building2,
    mockupId: 'warga-profil',
    pageLink: { label: 'Buka Profil & APBDes', to: '/profil' },
    steps: [
      'Buka menu Profil untuk membaca sejarah singkat, visi & misi, serta batas wilayah Desa Karangresik.',
      'Gulir ke bagian Demografi Penduduk (nomor ①) untuk melihat total penduduk, jumlah KK, perbandingan laki-laki/perempuan, dan sebaran per dusun.',
      'Gulir ke bagian Transparansi APBDes (nomor ②) untuk melihat total Pendapatan, Belanja, Pembiayaan, serta rincian penggunaan anggaran tiap bidang pembangunan.',
      'Lihat bagian Struktur Perangkat Desa (nomor ③) untuk mengenal aparatur Pemerintah Desa Karangresik.',
    ],
  },
  {
    id: 'berita-agenda-kontak',
    title: '6. Membaca Berita, Jadwal Agenda, Galeri & Kontak Darurat',
    summary: 'Ikuti kabar terbaru desa, jadwal kegiatan warga, dan nomor siaga darurat.',
    icon: Newspaper,
    mockupId: 'warga-berita',
    pageLink: { label: 'Buka Berita Desa', to: '/berita' },
    steps: [
      'Di halaman Berita & Kegiatan, klik artikel untuk membaca laporan lengkap beserta galeri foto tambahan di bagian bawah (nomor ①). Klik foto galeri untuk memperbesar.',
      'Gunakan tombol Bagikan ke WhatsApp di sidebar artikel (nomor ②) untuk meneruskan informasi resmi desa ke grup keluarga atau RT/RW.',
      'Buka menu Agenda untuk mengecek jadwal Posyandu, Musdes, atau kerja bakti, dan buka menu Kontak (nomor ③) untuk menelepon/WA Kantor Desa, Bidan, Ambulans, atau Babinsa.',
    ],
  },
  {
    id: 'pasang-di-hp',
    title: '7. Cara Memasang SIDESA ke Layar Utama HP (PWA)',
    summary: 'Akses lebih cepat layaknya aplikasi tanpa perlu mengunduh dari Play Store.',
    icon: Smartphone,
    steps: [
      'Pengguna Android (Chrome): buka website SIDESA → ketuk ikon titik tiga (⋮) di pojok kanan atas → pilih "Tambahkan ke layar utama" / "Install app" → ketuk Pasang.',
      'Pengguna iPhone (Safari): buka website SIDESA → ketuk ikon Bagikan (kotak dengan panah ke atas) di bagian bawah → pilih "Tambah ke Layar Utama" → ketuk Tambah.',
      'Ikon SIDESA Karangresik akan muncul di layar utama HP Anda dan dapat dibuka kapan saja dengan satu ketukan.',
    ],
  },
];

export function PanduanWargaPage() {
  usePageMeta(
    'Panduan Warga',
    'Buku panduan visual cara menggunakan website SIDESA Karangresik bagi masyarakat.'
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(
    CITIZEN_GUIDE_SECTIONS[0].id
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CITIZEN_GUIDE_SECTIONS;
    return CITIZEN_GUIDE_SECTIONS.filter(
      (section) =>
        section.title.toLowerCase().includes(q) ||
        section.summary.toLowerCase().includes(q) ||
        section.steps.some((s) => s.toLowerCase().includes(q)) ||
        (section.tip?.toLowerCase().includes(q) ?? false)
    );
  }, [searchQuery]);

  return (
    <div className="bg-paper pb-20 pt-24 sm:pt-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-paper-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
              Buku Panduan Publik
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Panduan Warga SIDESA
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              Petunjuk bergambar cara menggunakan layanan informasi, direktori UMKM,
              peta desa, dan transparansi APBDes di portal resmi Desa Karangresik.
            </p>
          </div>

          <a
            href="/docs/GUIDEBOOK_SIDESA_KARANGRESIK.pdf"
            download="Guidebook-SIDESA-Karangresik.pdf"
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-forest-800 sm:w-auto print:hidden"
          >
            <Download className="h-4 w-4" />
            Unduh Guidebook (PDF)
          </a>
        </div>

        {/* Pencarian */}
        <div className="relative mt-6 print:hidden">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari panduan (misal: surat, WhatsApp, peta, APBDes, HP)..."
            className="w-full rounded-xl border border-paper-line bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:outline-none"
          />
        </div>

        {/* Daftar Panduan */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-paper-line bg-white p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-ink-subtle/50" />
            <p className="mt-3 text-sm font-semibold text-ink">
              Topik panduan tidak ditemukan.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filtered.map((section) => {
              const Icon = section.icon;
              const isOpen =
                openId === section.id || searchQuery.trim().length > 0;
              return (
                <article
                  key={section.id}
                  className="break-inside-avoid overflow-hidden rounded-2xl border border-paper-line bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenId(isOpen && !searchQuery ? null : section.id)
                    }
                    className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-paper/40 sm:p-5"
                  >
                    <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700 sm:h-10 sm:w-10">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-serif text-base font-semibold leading-snug text-ink sm:text-lg">
                          {section.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {section.summary}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-ink-subtle transition-transform duration-300 print:hidden ${
                        isOpen ? 'rotate-180 text-forest-700' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] print:!grid-rows-[1fr] print:!opacity-100 ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="space-y-4 border-t border-paper-line bg-paper/40 px-4 pb-5 pt-4 sm:px-5 sm:pb-6">
                        {section.mockupId && (
                          <GuideMockup id={section.mockupId} />
                        )}

                        <ol className="space-y-2.5 text-sm text-ink">
                          {section.steps.map((step, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-700 font-mono text-xs font-bold text-white">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed text-ink-muted">
                                {step}
                              </span>
                            </li>
                          ))}
                        </ol>

                        {section.tip && (
                          <div className="rounded-xl border border-ochre-100 bg-ochre-50 px-4 py-3 text-xs leading-relaxed text-ochre-700">
                            <strong>Tips:</strong> {section.tip}
                          </div>
                        )}

                        {section.pageLink && (
                          <div className="print:hidden">
                            <Link
                              to={section.pageLink.to}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-forest-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
                            >
                              {section.pageLink.label}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
