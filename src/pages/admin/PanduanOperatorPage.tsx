import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  Download,
  FileText,
  HelpCircle,
  MapPin,
  Newspaper,
  QrCode,
  Search,
  ShieldCheck,
  Store,
} from 'lucide-react';
import {
  GuideMockup,
  type GuideMockupId,
} from '../../components/guide/GuideMockups';
import { usePageMeta } from '../../hooks/usePageMeta';

interface GuideSection {
  id: string;
  title: string;
  summary: string;
  icon: typeof BookOpen;
  mockupId?: GuideMockupId;
  moduleLink?: { label: string; to: string };
  steps: string[];
  tip?: string;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'keamanan-akun',
    title: '1. Keamanan Akun & Sesi Masuk',
    summary: 'Aturan dasar masuk, keluar, dan mengganti kata sandi operator desa.',
    icon: ShieldCheck,
    mockupId: 'admin-login',
    moduleLink: { label: 'Buka Pengaturan Akun', to: '/admin/pengaturan' },
    steps: [
      'Akses halaman login melalui tautan "Portal Perangkat Desa" di bagian paling bawah (footer) website, atau langsung buka alamat /login.',
      'Jika menggunakan komputer bersama di Kantor Desa, selalu klik tombol "Keluar (Logout)" di kiri bawah sidebar setelah selesai bekerja.',
      'Demi keamanan, sistem akan otomatis mengeluarkan sesi (auto-logout) apabila tidak ada aktivitas selama 30 menit.',
      'Untuk mengganti kata sandi secara mandiri, buka menu Pengaturan Akun → masukkan kata sandi baru (minimal 6 karakter) → klik Simpan.',
    ],
    tip: 'Jika terjadi 5 kali salah kata sandi berturut-turut, tombol masuk akan terkunci sementara selama 30 detik untuk mencegah penyalahgunaan.',
  },
  {
    id: 'koordinat-maps',
    title: '2. Cara Mengambil Koordinat Google Maps untuk UMKM',
    summary: 'Agar tombol "Rute Maps" pada kartu UMKM langsung mengarahkan pembeli ke lokasi usaha.',
    icon: MapPin,
    mockupId: 'admin-koordinat',
    moduleLink: { label: 'Buka Direktori UMKM', to: '/admin/umkm' },
    steps: [
      'Buka Google Maps di laptop atau HP, lalu cari lokasi warung/usaha UMKM warga yang ingin ditandai.',
      'Di laptop: klik kanan tepat pada titik lokasi → klik angka koordinat paling atas (contoh: -7.176389, 108.163889) untuk menyalin otomatis.',
      'Di HP: tekan dan tahan pada titik lokasi hingga muncul pin merah → geser panel bawah lalu salin angka koordinatnya.',
      'Kembali ke formulir Tambah/Edit UMKM di SIDESA, lalu tempel (Paste) pada kolom "Tempel Koordinat dari Google Maps".',
      'Kolom Latitude dan Longitude akan terisi otomatis dan tombol "Rute Maps" langsung muncul pada kartu UMKM publik.',
    ],
    tip: 'Koordinat pusat Desa Karangresik (Kec. Jamanis) berada di sekitar -7.176389, 108.163889.',
  },
  {
    id: 'kelola-umkm',
    title: '3. Mengelola Direktori UMKM Warga',
    summary: 'Tambah katalog usaha warga, foto produk, nomor WhatsApp, dan lokasi peta.',
    icon: Store,
    mockupId: 'admin-umkm',
    moduleLink: { label: 'Buka Direktori UMKM', to: '/admin/umkm' },
    steps: [
      'Buka menu Direktori UMKM → klik tombol "Tambah UMKM".',
      'Isi Nama Usaha, Kategori (Kuliner / Kelontong / Jasa / Kerajinan), Nama Pemilik, Kisaran Harga, Jam Buka, dan Dusun.',
      'Masukkan Nomor WhatsApp seperti biasa (misal 0812-3456-7890). Sistem otomatis mengubahnya ke format internasional 628... agar tombol "Pesan via WhatsApp" langsung berfungsi.',
      'Unggah foto produk/warung (format JPG, PNG, atau WebP). Sistem otomatis mengecilkan ukuran foto (<400KB) agar website tetap cepat di HP warga.',
      'Isi koordinat Google Maps (opsional). Jika diisi, lokasi UMKM otomatis muncul sebagai pin oranye di halaman Peta Desa.',
    ],
    tip: 'Saat Anda mengganti foto atau menghapus data UMKM, foto lama di penyimpanan server otomatis ikut terhapus agar kuota gratis tetap hemat.',
  },
  {
    id: 'kelola-berita',
    title: '4. Menulis Berita, Multi-Foto & Status Draft / Publish',
    summary: 'Editor artikel profesional, sisip foto di tengah paragraf, galeri dokumentasi, dan publikasi.',
    icon: Newspaper,
    mockupId: 'admin-berita',
    moduleLink: { label: 'Buka Berita & Kegiatan', to: '/admin/berita' },
    steps: [
      'Buka menu Berita & Kegiatan → klik "Tulis Berita". Ketik Judul Berita dan kolom Slug URL akan terisi otomatis.',
      'Gunakan toolbar format di atas kolom isi untuk membuat Subjudul (##), Teks Tebal (**...**), Kutipan (>), dan Daftar Poin (-). Subjudul otomatis membentuk Daftar Isi di sidebar halaman baca.',
      'Gunakan tab "Pratinjau" untuk melihat tampilan akhir artikel persis seperti yang dibaca warga sebelum dipublikasikan.',
      'Multi-Foto Berita: unggah Foto Sampul utama, sisipkan foto di tengah paragraf melalui tombol "Sisipkan Foto di Artikel" (bisa disertai keterangan/caption), serta tambahkan beberapa foto di bagian "Galeri Foto Tambahan" untuk tampil sebagai lightbox di bawah berita.',
      'Centang "Langsung tampilkan ke publik (Publish)" jika siap tayang, atau biarkan tidak tercentang untuk menyimpannya sebagai Draft. Status Published ↔ Draft juga bisa diubah sekali klik dari daftar berita.',
    ],
    tip: 'Berita berstatus Draft tidak dapat dilihat oleh pengunjung publik maupun lewat tautan langsung. Saat berita dihapus, seluruh foto sampul dan galeri terkait ikut terhapus otomatis dari server.',
  },
  {
    id: 'agenda-galeri-kontak',
    title: '5. Mengelola Agenda, Galeri, Layanan Surat & Kontak',
    summary: 'Pembaruan jadwal warga, arsip foto, syarat surat, dan nomor darurat.',
    icon: Calendar,
    moduleLink: { label: 'Buka Agenda Desa', to: '/admin/agenda' },
    steps: [
      'Agenda Desa: masukkan jadwal Posyandu, Musdes, kerja bakti, atau penyaluran bantuan. Agenda yang tanggalnya sudah lewat otomatis masuk ke filter "Sudah Lewat".',
      'Galeri Desa: unggah foto dokumentasi kegiatan atau potensi desa berdasarkan kategori. Pengunjung dapat memperbesar foto dengan klik (lightbox).',
      'Layanan Surat: ketik persyaratan berkas satu per satu di kotak "Tambah persyaratan baru..." lalu tekan Tambah/Enter.',
      'Kontak Penting: atur nomor telepon & WhatsApp untuk Kantor Desa, Bidan, Ambulans, Babinsa, dan Bhabinkamtibmas. Nomor urut kecil akan tampil paling atas.',
    ],
  },
  {
    id: 'profil-perangkat-apbdes',
    title: '6. Memperbarui Profil Desa, Foto Hero Beranda, Perangkat & APBDes',
    summary: 'Mengatur foto latar beranda (slider HD), logo resmi, struktur aparatur, demografi, dan rincian anggaran.',
    icon: Building2,
    mockupId: 'admin-profil',
    moduleLink: { label: 'Buka Profil & APBDes', to: '/admin/profil-desa' },
    steps: [
      'Foto Hero Beranda (/admin/profil-desa → tab Identitas & Logo): unggah 1 atau lebih foto lanskap desa (kualitas HD, otomatis dikompres jernih). Jika lebih dari 1 foto, beranda otomatis bergeser tiap 12 detik dan dapat digeser manual (tombol minimalis / usap jari di HP). Jika kosong, beranda memakai latar hijau solid resmi desa.',
      'Identitas & Logo (/admin/profil-desa → tab Identitas & Logo): unggah Logo Resmi Desa, perbarui alamat, jam pelayanan, telepon, dan email kantor desa.',
      'Perangkat Desa (/admin/perangkat): tambahkan nama, jabatan, foto, dan Urutan Tampil. Perangkat dengan Urutan #1 (Kepala Desa) otomatis tampil paling awal di bagian Struktur Perangkat Desa Beranda & Profil.',
      'Sejarah & Visi-Misi: perbarui riwayat desa, visi, poin misi (bisa tambah/hapus poin), serta batas wilayah.',
      'Demografi & Rincian APBDes: masukkan angka penduduk, KK, sebaran dusun, serta total Pendapatan, Belanja, Pembiayaan, gambar infografis, Rincian Sumber Pendapatan, dan Rincian Penggunaan Belanja per Bidang (lengkap dengan daftar program kerjanya).',
    ],
    tip: 'Menu Profil & APBDes menggunakan mode Update-Only (hanya ubah, tidak bisa terhapus) agar data utama desa selalu aman.',
  },
  {
    id: 'qr-dan-export',
    title: '7. Cetak Poster QR Code & Export Rekap Excel (CSV)',
    summary: 'Media promosi portal desa untuk Kantor Desa dan laporan bulanan.',
    icon: QrCode,
    mockupId: 'admin-qrcode',
    moduleLink: { label: 'Buka Dashboard Admin', to: '/admin/dashboard' },
    steps: [
      'Di bagian bawah Dashboard Admin, tersedia fitur "QR Code Portal Desa (Siap Cetak)".',
      'Pastikan kolom Domain Website sudah sesuai alamat resmi website (misal https://desakarangresik.web.id), lalu pilih halaman tujuan (Beranda, UMKM, Layanan, atau Peta).',
      'Klik "Unduh Poster Siap Cetak" untuk mendapatkan gambar poster PNG siap cetak dan ditempel di mading Kantor Desa atau warung UMKM.',
      'Di halaman UMKM, Peta Fasum, Agenda, Layanan Surat, Kontak, dan Perangkat Desa tersedia tombol "Export CSV" untuk mengunduh rekap data yang langsung rapi dibuka di Microsoft Excel.',
    ],
  },
  {
    id: 'faq-operator',
    title: '8. Pemecahan Masalah Umum (FAQ)',
    summary: 'Solusi cepat jika mengalami kendala saat mengoperasikan dashboard.',
    icon: HelpCircle,
    steps: [
      'Foto gagal diunggah: pastikan format file adalah JPG, PNG, atau WebP (bukan HEIC/PDF). Sistem mengompres foto otomatis (reguler <400KB, Hero HD <950KB) dengan batas maksimal server 2MB per file.',
      'UMKM belum muncul di Peta Desa: periksa apakah kolom Latitude dan Longitude pada data UMKM tersebut sudah terisi.',
      'Foto Hero Beranda belum berubah setelah diunggah: muat ulang (refresh) halaman beranda agar cache browser langsung menyinkronkan foto terbaru.',
      'Lupa kata sandi akun admin: hubungi koordinator KKN / pengelola proyek Supabase untuk reset kata sandi melalui menu Authentication → Users di Supabase.',
    ],
  },
];

export function PanduanOperatorPage() {
  usePageMeta('Panduan Operator');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(GUIDE_SECTIONS[0].id);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GUIDE_SECTIONS;
    return GUIDE_SECTIONS.filter(
      (section) =>
        section.title.toLowerCase().includes(q) ||
        section.summary.toLowerCase().includes(q) ||
        section.steps.some((s) => s.toLowerCase().includes(q)) ||
        (section.tip?.toLowerCase().includes(q) ?? false)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 border-b border-paper-line pb-4 sm:flex-row sm:items-end sm:justify-between sm:pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ochre-700">
            Dokumentasi Internal Admin
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Panduan Operator SIDESA
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Petunjuk praktis penggunaan Dashboard Admin bagi perangkat &amp; operator
            Desa Karangresik.
          </p>
        </div>

        <a
          href="/docs/GUIDEBOOK_SIDESA_KARANGRESIK.pdf"
          download="Guidebook-SIDESA-Karangresik.pdf"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-paper-line bg-white px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper sm:w-auto print:hidden"
        >
          <Download className="h-4 w-4 text-forest-700" />
          Unduh Guidebook (PDF)
        </a>
      </div>

      {/* Pencarian Panduan */}
      <div className="relative print:hidden">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari panduan (misal: hero, multi-foto, APBDes, koordinat, WhatsApp, QR Code)..."
          className="w-full rounded-xl border border-paper-line bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:outline-none"
        />
      </div>

      {/* Daftar Panduan */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-ink-subtle/50" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Topik panduan tidak ditemukan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((section) => {
            const Icon = section.icon;
            const isOpen = openId === section.id || searchQuery.trim().length > 0;
            return (
              <div
                key={section.id}
                className="break-inside-avoid overflow-hidden rounded-2xl border border-paper-line bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen && !searchQuery ? null : section.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-paper/40 sm:gap-4 sm:p-5"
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
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-4 border-t border-paper-line bg-paper/40 px-4 pb-5 pt-4 sm:px-5 sm:pb-6">
                      {section.mockupId && <GuideMockup id={section.mockupId} />}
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
                        <div className="mt-4 rounded-xl border border-ochre-100 bg-ochre-50 px-4 py-3 text-xs leading-relaxed text-ochre-700">
                          <strong>Catatan:</strong> {section.tip}
                        </div>
                      )}

                      {section.moduleLink && (
                        <div className="mt-4 print:hidden">
                          <Link
                            to={section.moduleLink.to}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-forest-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
                          >
                            {section.moduleLink.label}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
