import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn } from 'lucide-react';

export type GuideMockupId =
  | 'warga-beranda'
  | 'warga-layanan'
  | 'warga-umkm'
  | 'warga-peta'
  | 'warga-profil'
  | 'warga-berita'
  | 'admin-login'
  | 'admin-koordinat'
  | 'admin-umkm'
  | 'admin-berita'
  | 'admin-profil'
  | 'admin-qrcode';

interface GuideVisualMeta {
  title: string;
  url: string;
  image: string;
  highlights: string[];
}

const GUIDE_VISUALS: Record<GuideMockupId, GuideVisualMeta> = {
  'warga-beranda': {
    title: 'Tampilan Asli Halaman Beranda',
    url: 'desakarangresik.web.id',
    image: '/images/guide/warga-beranda.jpg',
    highlights: [
      'Menu navigasi utama di bagian atas untuk membuka semua halaman desa',
      'Kartu Status Loket Kantor Desa otomatis (Buka/Tutup WIB) + tombol Kontak Darurat & Peta',
      'Ringkasan statistik desa serta tombol Panduan Layanan Surat & Jelajahi',
    ],
  },
  'warga-layanan': {
    title: 'Tampilan Asli Halaman Layanan Surat',
    url: 'desakarangresik.web.id/layanan',
    image: '/images/guide/warga-layanan.jpg',
    highlights: [
      'Kolom pencarian cepat nama surat (SKU, SKTM, Domisili, Pengantar KTP, dll.)',
      'Daftar persyaratan berkas & estimasi waktu pelayanan tampil jelas per kartu',
      'Alur pengurusan dari RT/RW hingga loket Kantor Desa',
    ],
  },
  'warga-umkm': {
    title: 'Tampilan Asli Direktori UMKM Warga',
    url: 'desakarangresik.web.id/umkm',
    image: '/images/guide/warga-umkm.jpg',
    highlights: [
      'Filter kategori usaha (Kuliner, Kelontong, Jasa, Kerajinan) dan filter Dusun',
      'Kartu usaha menampilkan foto produk, kisaran harga, dan jam operasional',
      'Tombol Pesan via WhatsApp langsung terhubung ke pemilik usaha',
    ],
  },
  'warga-peta': {
    title: 'Tampilan Asli Peta Administrasi Desa',
    url: 'desakarangresik.web.id/peta',
    image: '/images/guide/warga-peta.jpg',
    highlights: [
      'Peta Administrasi Desa Karangresik skala 1:20.000 dengan batas 7 kedusunan & 20 sarana',
      'Dilengkapi tombol Zoom In/Out, Geser, dan Layar Penuh (Fullscreen) agar mudah dibaca di HP',
      'Tersedia tombol Unduh Peta (HD) dan daftar lengkap sarana pendidikan, ibadah, & pemerintahan',
    ],
  },
  'warga-profil': {
    title: 'Tampilan Asli Profil Desa & Transparansi',
    url: 'desakarangresik.web.id/profil',
    image: '/images/guide/warga-profil.jpg',
    highlights: [
      'Sejarah resmi Desa Karangresik, Visi & Misi, serta Batas Wilayah',
      'Data Demografi Penduduk (5.459 Jiwa, 1.721 KK, 7 Kedusunan)',
      'Transparansi APBDes & Struktur 15 Perangkat Desa',
    ],
  },
  'warga-berita': {
    title: 'Tampilan Asli Berita & Kegiatan Desa',
    url: 'desakarangresik.web.id/berita',
    image: '/images/guide/warga-berita.jpg',
    highlights: [
      'Daftar berita terbaru lengkap dengan foto sampul dan tanggal publikasi',
      'Klik artikel untuk membaca isi lengkap, galeri foto zoom, dan daftar isi',
      'Tombol bagikan cepat ke WhatsApp, Facebook, X, dan Telegram',
    ],
  },
  'admin-login': {
    title: 'Tampilan Asli Portal Login Operator',
    url: 'desakarangresik.web.id/login',
    image: '/images/guide/admin-login.jpg',
    highlights: [
      'Masukkan email & kata sandi operator perangkat desa yang telah terdaftar',
      'Dilengkapi proteksi kunci sementara (30 detik) jika salah sandi 5 kali',
      'Auto-logout otomatis bila tidak aktif selama 30 menit demi keamanan',
    ],
  },
  'admin-koordinat': {
    title: 'Tampilan Asli Modul UMKM (Input Koordinat Maps)',
    url: 'desakarangresik.web.id/admin/umkm',
    image: '/images/guide/admin-umkm.jpg',
    highlights: [
      'Buka Tambah / Edit UMKM untuk menempel koordinat Google Maps secara otomatis',
      'Latitude dan Longitude otomatis terpisah tanpa perlu input manual satu per satu',
      'Kartu UMKM yang memiliki koordinat otomatis menampilkan tombol Rute Maps di publik',
    ],
  },
  'admin-umkm': {
    title: 'Tampilan Asli Modul Direktori UMKM',
    url: 'desakarangresik.web.id/admin/umkm',
    image: '/images/guide/admin-umkm.jpg',
    highlights: [
      'Kelola daftar usaha warga: tambah, ubah, atau hapus data UMKM',
      'Nomor WA otomatis diformat ke kode negara (628...) dan foto otomatis dikompres',
      'Tersedia kolom koordinat opsional agar lokasi UMKM tampil di Peta Desa',
    ],
  },
  'admin-berita': {
    title: 'Tampilan Asli Modul Berita & Kegiatan',
    url: 'desakarangresik.web.id/admin/berita',
    image: '/images/guide/admin-berita.jpg',
    highlights: [
      'Klik Tulis Berita untuk membuka editor teks, pratinjau, & unggah multi-foto',
      'Ubah status Draft ↔ Published dengan sekali klik dari tabel daftar berita',
      'Foto sampul & galeri otomatis terhapus dari server saat berita dihapus',
    ],
  },
  'admin-profil': {
    title: 'Tampilan Asli Modul Profil Desa & APBDes',
    url: 'desakarangresik.web.id/admin/profil-desa',
    image: '/images/guide/admin-profil.jpg',
    highlights: [
      'Atur foto latar slider beranda, logo resmi, sejarah, visi-misi, & jam kantor',
      'Perbarui data demografi penduduk per dusun dan rincian anggaran APBDes',
      'Klik Simpan Perubahan agar pembaruan langsung tayang di website publik',
    ],
  },
  'admin-qrcode': {
    title: 'Tampilan Asli Modul QR Code Portal',
    url: 'desakarangresik.web.id/admin/qr-code',
    image: '/images/guide/admin-qrcode.jpg',
    highlights: [
      'Pilih halaman tujuan (Beranda, Layanan Surat, UMKM, Peta, atau Berita)',
      'Unduh gambar QR Code resolusi tinggi siap tempel di papan pengumuman',
      'Bisa langsung dicetak (Print) sebagai poster layanan Kantor Desa',
    ],
  },
};

export function GuideMockup({ id }: { id: GuideMockupId }) {
  const [zoomed, setZoomed] = useState(false);
  const meta = GUIDE_VISUALS[id];

  return (
    <>
      <figure className="overflow-hidden rounded-2xl border border-paper-line bg-white shadow-sm">
        {/* Browser Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line bg-paper/90 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </span>
            <span className="text-sm font-semibold text-ink">{meta.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-paper-line bg-white px-2.5 py-0.5 font-mono text-xs text-ink-muted">
              {meta.url}
            </span>
            <button
              type="button"
              onClick={() => setZoomed(true)}
              className="inline-flex items-center gap-1 rounded-md border border-paper-line bg-white px-2.5 py-1 text-xs font-medium text-forest transition hover:border-forest hover:bg-forest-tint"
              title="Perbesar tampilan gambar"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              Perbesar
            </button>
          </div>
        </div>

        {/* Real Website Screenshot */}
        <div
          onClick={() => setZoomed(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setZoomed(true);
            }
          }}
          className="group relative cursor-zoom-in overflow-hidden bg-slate-100"
        >
          <img
            src={meta.image}
            alt={meta.title}
            loading="lazy"
            className="block h-auto w-full object-cover transition duration-300 group-hover:scale-[1.01]"
          />
        </div>

        {/* Readable Highlights Footer */}
        <figcaption className="border-t border-paper-line bg-paper/50 px-4 py-3.5">
          <ul className="space-y-1.5 text-sm leading-relaxed text-ink">
            {meta.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </figcaption>
      </figure>

      {/* Lightbox Modal via Portal */}
      {zoomed &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
            onClick={() => setZoomed(false)}
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              aria-label="Tutup tampilan penuh"
              className="fixed right-4 top-4 z-[10000] inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-6 w-6" />
            </button>
            <div
              className="flex max-h-[92vh] max-w-6xl flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={meta.image}
                alt={meta.title}
                className="max-h-[84vh] w-auto max-w-full rounded-xl border border-white/15 object-contain shadow-2xl"
              />
              <p className="text-center text-sm font-medium text-white/90">
                {meta.title} — <span className="font-mono text-white/70">{meta.url}</span>
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
