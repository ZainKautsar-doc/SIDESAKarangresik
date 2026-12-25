import type { ReactNode } from 'react';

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

interface LegendItem {
  num: number;
  label: string;
}

interface MockupFrameProps {
  title: string;
  url: string;
  legend: LegendItem[];
  children: ReactNode;
}

function Callout({
  cx,
  cy,
  num,
  tx,
  ty,
}: {
  cx: number;
  cy: number;
  num: number;
  tx: number;
  ty: number;
}) {
  return (
    <g>
      <line
        x1={cx}
        y1={cy}
        x2={tx}
        y2={ty}
        stroke="#C2842D"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
      <circle cx={tx} cy={ty} r="3.5" fill="#C2842D" />
      <circle
        cx={cx}
        cy={cy}
        r="12"
        fill="#C2842D"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="11"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {num}
      </text>
    </g>
  );
}

function MockupFrame({ title, url, legend, children }: MockupFrameProps) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-paper-line bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-paper-line bg-paper/80 px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <span className="truncate rounded-md border border-paper-line bg-white px-2.5 py-0.5 font-mono text-[10px] text-ink-subtle">
          {url}
        </span>
        <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-forest-700 sm:inline">
          Ilustrasi UI
        </span>
      </div>

      <div className="bg-paper/40 p-2.5 sm:p-3">
        <svg
          viewBox="0 0 640 310"
          className="h-auto w-full rounded-xl border border-paper-line/80 bg-white"
          role="img"
          aria-label={title}
        >
          {children}
        </svg>
      </div>

      <figcaption className="border-t border-paper-line bg-paper/50 px-3.5 py-2.5">
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {legend.map((item) => (
            <span
              key={item.num}
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted"
            >
              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ochre-600 font-mono text-[10px] font-bold text-white">
                {item.num}
              </span>
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

export function GuideMockup({ id }: { id: GuideMockupId }) {
  switch (id) {
    case 'warga-beranda':
      return (
        <MockupFrame
          title="Ilustrasi Halaman Beranda SIDESA Karangresik"
          url="desakarangresik.web.id"
          legend={[
            { num: 1, label: 'Menu navigasi utama' },
            { num: 2, label: 'Hero & Kartu Status Loket Kantor Desa' },
            { num: 3, label: 'Kolom pencarian lintas fitur' },
            { num: 4, label: '6 pintasan layanan cepat' },
          ]}
        >
          {/* Hero Forest Block */}
          <rect x="0" y="0" width="640" height="175" fill="#0F2744" />
          {/* Top Nav */}
          <rect x="20" y="14" width="90" height="12" rx="4" fill="#FFFFFF" opacity="0.9" />
          <rect x="250" y="16" width="38" height="8" rx="3" fill="#DCE8F7" opacity="0.7" />
          <rect x="298" y="16" width="38" height="8" rx="3" fill="#DCE8F7" opacity="0.7" />
          <rect x="346" y="16" width="38" height="8" rx="3" fill="#DCE8F7" opacity="0.7" />
          <rect x="394" y="16" width="38" height="8" rx="3" fill="#DCE8F7" opacity="0.7" />
          <rect x="442" y="16" width="38" height="8" rx="3" fill="#DCE8F7" opacity="0.7" />
          <rect x="540" y="12" width="76" height="18" rx="9" fill="#C2842D" />
          {/* Left Hero Text */}
          <rect x="36" y="56" width="190" height="16" rx="4" fill="#FFFFFF" />
          <rect x="36" y="78" width="150" height="10" rx="3" fill="#F3E5CF" opacity="0.9" />
          <rect x="36" y="98" width="240" height="7" rx="3" fill="#DCE8F7" opacity="0.55" />
          <rect x="36" y="110" width="210" height="7" rx="3" fill="#DCE8F7" opacity="0.55" />
          <rect x="36" y="130" width="115" height="24" rx="12" fill="#C2842D" />
          <rect x="160" y="130" width="75" height="24" rx="12" fill="#FFFFFF" opacity="0.18" />
          {/* Right Office Service Status Card */}
          <rect x="424" y="48" width="154" height="106" rx="12" fill="#153A66" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <rect x="436" y="60" width="76" height="8" rx="3" fill="#FFFFFF" />
          <rect x="524" y="58" width="42" height="13" rx="6.5" fill="#10B981" opacity="0.35" />
          <rect x="436" y="80" width="128" height="6" rx="2" fill="#DCE8F7" opacity="0.7" />
          <rect x="436" y="94" width="112" height="6" rx="2" fill="#DCE8F7" opacity="0.55" />
          <rect x="436" y="118" width="60" height="22" rx="6" fill="#FFFFFF" />
          <rect x="504" y="118" width="60" height="22" rx="6" fill="#FFFFFF" opacity="0.2" />
          {/* Global Search Bar */}
          <rect x="95" y="192" width="450" height="34" rx="17" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="2" />
          <circle cx="116" cy="209" r="6" fill="none" stroke="#1D4E89" strokeWidth="2" />
          <rect x="132" y="205" width="190" height="8" rx="3" fill="#CBD5E1" />
          <rect x="475" y="198" width="62" height="22" rx="11" fill="#1D4E89" />
          {/* 6 Quick Access Tiles */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${52 + i * 91}, 242)`}>
              <rect width="80" height="50" rx="10" fill="#F8F9FB" stroke="#DCE3EC" />
              <circle cx="40" cy="18" r="9" fill="#DCE8F7" />
              <rect x="16" y="34" width="48" height="6" rx="2" fill="#181C19" opacity="0.7" />
            </g>
          ))}
          {/* Callouts */}
          <Callout cx={365} cy={52} num={1} tx={365} ty={24} />
          <Callout cx={604} cy={88} num={2} tx={578} ty={88} />
          <Callout cx={56} cy={209} num={3} tx={95} ty={209} />
          <Callout cx={604} cy={267} num={4} tx={586} ty={267} />
        </MockupFrame>
      );

    case 'warga-layanan':
      return (
        <MockupFrame
          title="Ilustrasi Halaman Panduan Layanan Surat"
          url="desakarangresik.web.id/layanan"
          legend={[
            { num: 1, label: 'Pencarian jenis surat' },
            { num: 2, label: 'Kartu syarat berkas (centang satu per satu)' },
            { num: 3, label: 'Estimasi waktu & alur loket desa' },
          ]}
        >
          <rect x="0" y="0" width="640" height="72" fill="#0F2744" />
          <rect x="30" y="20" width="180" height="14" rx="4" fill="#FFFFFF" />
          <rect x="30" y="42" width="270" height="8" rx="3" fill="#DCE8F7" opacity="0.65" />
          {/* Search Input */}
          <rect x="30" y="88" width="580" height="32" rx="10" fill="#F8F9FB" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="52" y="100" width="180" height="8" rx="3" fill="#94A3B8" />
          {/* Service Cards */}
          {[0, 1].map((col) => (
            <g key={col} transform={`translate(${30 + col * 298}, 136)`}>
              <rect width="282" height="154" rx="12" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
              <rect x="16" y="16" width="150" height="11" rx="3" fill="#0F2744" />
              <rect x="196" y="14" width="70" height="16" rx="8" fill="#F3E5CF" />
              <rect x="16" y="42" width="90" height="7" rx="2" fill="#1D4E89" />
              {[0, 1, 2].map((r) => (
                <g key={r} transform={`translate(16, ${58 + r * 18})`}>
                  <circle cx="5" cy="5" r="4" fill="#1D4E89" />
                  <rect x="16" y="2" width={160 - r * 20} height="6" rx="2" fill="#64748B" />
                </g>
              ))}
              <rect x="16" y="118" width="250" height="22" rx="6" fill="#F8F9FB" />
              <rect x="26" y="126" width="190" height="6" rx="2" fill="#1D4E89" opacity="0.7" />
            </g>
          ))}
          <Callout cx={578} cy={104} num={1} tx={525} ty={104} />
          <Callout cx={260} cy={205} num={2} tx={180} ty={205} />
          <Callout cx={578} cy={265} num={3} tx={545} ty={265} />
        </MockupFrame>
      );

    case 'warga-umkm':
      return (
        <MockupFrame
          title="Ilustrasi Direktori UMKM & Pesan WhatsApp"
          url="desakarangresik.web.id/umkm"
          legend={[
            { num: 1, label: 'Filter kategori & dusun' },
            { num: 2, label: 'Foto produk, harga & jam buka' },
            { num: 3, label: 'Tombol Pesan via WhatsApp langsung ke pemilik' },
          ]}
        >
          <rect x="0" y="0" width="640" height="64" fill="#0F2744" />
          <rect x="30" y="20" width="170" height="14" rx="4" fill="#FFFFFF" />
          <rect x="30" y="40" width="230" height="7" rx="3" fill="#DCE8F7" opacity="0.65" />
          {/* Filter Pills */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={30 + i * 76}
              y="78"
              width="68"
              height="22"
              rx="11"
              fill={i === 0 ? '#1D4E89' : '#F8F9FB'}
              stroke="#DCE3EC"
            />
          ))}
          <rect x="465" y="78" width="145" height="22" rx="8" fill="#FFFFFF" stroke="#DCE3EC" />
          {/* 3 UMKM Cards */}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${30 + i * 198}, 116)`}>
              <rect width="184" height="176" rx="12" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
              <rect x="0" y="0" width="184" height="74" rx="12" fill="#DCE8F7" />
              <rect x="12" y="12" width="52" height="15" rx="7" fill="#C2842D" />
              <rect x="12" y="86" width="130" height="10" rx="3" fill="#0F2744" />
              <rect x="12" y="102" width="95" height="7" rx="2" fill="#C2842D" />
              <rect x="12" y="116" width="145" height="6" rx="2" fill="#94A3B8" />
              <rect x="12" y="138" width="160" height="26" rx="8" fill="#15803D" />
              <rect x="42" y="148" width="100" height="6" rx="2" fill="#FFFFFF" />
            </g>
          ))}
          <Callout cx={435} cy={89} num={1} tx={405} ty={89} />
          <Callout cx={320} cy={154} num={2} tx={285} ty={154} />
          <Callout cx={596} cy={267} num={3} tx={565} ty={267} />
        </MockupFrame>
      );

    case 'warga-peta':
      return (
        <MockupFrame
          title="Ilustrasi Peta Interaktif Desa Karangresik"
          url="desakarangresik.web.id/peta"
          legend={[
            { num: 1, label: 'Filter pin Fasilitas Umum & UMKM' },
            { num: 2, label: 'Klik pin lokasi di peta desa' },
            { num: 3, label: 'Popup detail & tombol Rute Google Maps' },
          ]}
        >
          {/* Map Filter Bar */}
          <rect x="24" y="18" width="592" height="32" rx="10" fill="#F8F9FB" stroke="#DCE3EC" />
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={36 + i * 94}
              y="24"
              width="84"
              height="20"
              rx="10"
              fill={i === 0 ? '#1D4E89' : '#FFFFFF'}
              stroke="#DCE3EC"
            />
          ))}
          {/* Map Canvas */}
          <rect x="24" y="62" width="592" height="228" rx="14" fill="#E8EFF8" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* Stylized Roads */}
          <path d="M24 190 Q180 140, 340 175 T616 140" fill="none" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M210 62 Q240 165, 290 290" fill="none" stroke="#FFFFFF" strokeWidth="6" />
          {/* Pins */}
          <circle cx="150" cy="165" r="10" fill="#1D4E89" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="262" cy="215" r="10" fill="#C2842D" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="485" cy="150" r="10" fill="#1D4E89" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Popup Card */}
          <rect x="288" y="96" width="180" height="94" rx="10" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="302" y="110" width="60" height="12" rx="6" fill="#DCE8F7" />
          <rect x="302" y="128" width="128" height="9" rx="3" fill="#0F2744" />
          <rect x="302" y="142" width="108" height="6" rx="2" fill="#94A3B8" />
          <rect x="302" y="156" width="152" height="22" rx="7" fill="#1D4E89" />
          <rect x="330" y="164" width="96" height="6" rx="2" fill="#FFFFFF" />
          <Callout cx={448} cy={34} num={1} tx={414} ty={34} />
          <Callout cx={112} cy={128} num={2} tx={145} ty={158} />
          <Callout cx={516} cy={167} num={3} tx={458} ty={167} />
        </MockupFrame>
      );

    case 'warga-profil':
      return (
        <MockupFrame
          title="Ilustrasi Halaman Profil, Demografi & Transparansi APBDes"
          url="desakarangresik.web.id/profil"
          legend={[
            { num: 1, label: 'Statistik demografi penduduk & dusun' },
            { num: 2, label: 'Rincian pendapatan & belanja APBDes per bidang' },
            { num: 3, label: 'Struktur perangkat Desa Karangresik' },
          ]}
        >
          {/* Demografi Row */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${24 + i * 150}, 20)`}>
              <rect width="138" height="58" rx="10" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
              <rect x="12" y="12" width="66" height="6" rx="2" fill="#94A3B8" />
              <rect x="12" y="26" width="84" height="14" rx="3" fill="#0F2744" />
              <rect x="12" y="45" width="54" height="5" rx="2" fill="#C2842D" />
            </g>
          ))}
          {/* APBDes Detail Box */}
          <rect x="24" y="94" width="380" height="194" rx="12" fill="#F8F9FB" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="40" y="108" width="160" height="10" rx="3" fill="#0F2744" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r} transform={`translate(40, ${130 + r * 36})`}>
              <rect width="348" height="28" rx="7" fill="#FFFFFF" stroke="#DCE3EC" />
              <rect x="10" y="7" width="140" height="6" rx="2" fill="#181C19" />
              <rect x="10" y="17" width="240" height="5" rx="2.5" fill="#E2E8F0" />
              <rect x="10" y="17" width={200 - r * 35} height="5" rx="2.5" fill="#1D4E89" />
            </g>
          ))}
          {/* Perangkat Desa Mini Grid */}
          <rect x="420" y="94" width="196" height="194" rx="12" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="436" y="108" width="120" height="10" rx="3" fill="#0F2744" />
          {[0, 1, 2].map((r) => (
            <g key={r} transform={`translate(436, ${130 + r * 48})`}>
              <circle cx="18" cy="18" r="15" fill="#DCE8F7" />
              <rect x="42" y="9" width="106" height="7" rx="2" fill="#0F2744" />
              <rect x="42" y="21" width="76" height="6" rx="2" fill="#C2842D" />
            </g>
          ))}
          <Callout cx={596} cy={49} num={1} tx={572} ty={49} />
          <Callout cx={386} cy={146} num={2} tx={340} ty={146} />
          <Callout cx={596} cy={196} num={3} tx={565} ty={196} />
        </MockupFrame>
      );

    case 'warga-berita':
      return (
        <MockupFrame
          title="Ilustrasi Berita Editorial, Agenda & Kontak Darurat"
          url="desakarangresik.web.id/berita"
          legend={[
            { num: 1, label: 'Artikel berita + galeri foto tambahan' },
            { num: 2, label: 'Sidebar info baca, share WA & daftar isi' },
            { num: 3, label: 'Akses cepat Agenda & Kontak Darurat' },
          ]}
        >
          {/* Left Article Column */}
          <rect x="24" y="20" width="388" height="270" rx="12" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="40" y="34" width="356" height="106" rx="10" fill="#DCE8F7" />
          <rect x="40" y="152" width="270" height="12" rx="3" fill="#0F2744" />
          <rect x="40" y="172" width="340" height="7" rx="2" fill="#94A3B8" />
          <rect x="40" y="185" width="320" height="7" rx="2" fill="#94A3B8" />
          <rect x="40" y="198" width="290" height="7" rx="2" fill="#94A3B8" />
          {/* Mini Gallery Strip */}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={40 + i * 86} y="220" width="76" height="52" rx="8" fill="#F8F9FB" stroke="#DCE3EC" />
          ))}
          {/* Right Sidebar Widgets */}
          <rect x="428" y="20" width="188" height="120" rx="12" fill="#F8F9FB" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="444" y="36" width="110" height="8" rx="2" fill="#0F2744" />
          <rect x="444" y="54" width="156" height="24" rx="8" fill="#15803D" />
          <rect x="444" y="88" width="130" height="6" rx="2" fill="#64748B" />
          <rect x="444" y="102" width="115" height="6" rx="2" fill="#64748B" />
          <rect x="444" y="116" width="140" height="6" rx="2" fill="#64748B" />
          {/* Emergency / Agenda Shortcut Card */}
          <rect x="428" y="156" width="188" height="134" rx="12" fill="#0F2744" />
          <rect x="444" y="174" width="120" height="9" rx="3" fill="#FFFFFF" />
          <rect x="444" y="194" width="156" height="32" rx="8" fill="#1D4E89" />
          <rect x="444" y="236" width="156" height="32" rx="8" fill="#C2842D" />
          <Callout cx={340} cy={246} num={1} tx={295} ty={246} />
          <Callout cx={596} cy={66} num={2} tx={565} ty={66} />
          <Callout cx={596} cy={250} num={3} tx={565} ty={250} />
        </MockupFrame>
      );

    case 'admin-login':
      return (
        <MockupFrame
          title="Ilustrasi Login Portal Perangkat Desa & Keamanan Sesi"
          url="desakarangresik.web.id/login"
          legend={[
            { num: 1, label: 'Tautan Portal Perangkat Desa di Footer' },
            { num: 2, label: 'Form Email & Kata Sandi Operator' },
            { num: 3, label: 'Auto-logout 30 menit & kunci 30 detik jika 5x salah' },
          ]}
        >
          {/* Left Split Brand Panel */}
          <rect x="24" y="24" width="248" height="262" rx="14" fill="#0F2744" />
          <circle cx="64" cy="64" r="18" fill="#1D4E89" stroke="#C2842D" strokeWidth="2" />
          <rect x="46" y="102" width="170" height="14" rx="4" fill="#FFFFFF" />
          <rect x="46" y="124" width="190" height="7" rx="2" fill="#DCE8F7" opacity="0.65" />
          <rect x="46" y="138" width="160" height="7" rx="2" fill="#DCE8F7" opacity="0.65" />
          {/* Security Notice Badge */}
          <rect x="46" y="220" width="204" height="44" rx="10" fill="#1D4E89" />
          <rect x="60" y="232" width="150" height="6" rx="2" fill="#F3E5CF" />
          <rect x="60" y="244" width="170" height="5" rx="2" fill="#DCE8F7" opacity="0.7" />
          {/* Right Login Form */}
          <rect x="292" y="24" width="324" height="262" rx="14" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="322" y="54" width="150" height="14" rx="4" fill="#0F2744" />
          <rect x="322" y="88" width="60" height="7" rx="2" fill="#64748B" />
          <rect x="322" y="100" width="264" height="32" rx="9" fill="#F8F9FB" stroke="#DCE3EC" />
          <rect x="322" y="148" width="76" height="7" rx="2" fill="#64748B" />
          <rect x="322" y="160" width="264" height="32" rx="9" fill="#F8F9FB" stroke="#DCE3EC" />
          <rect x="322" y="210" width="264" height="36" rx="10" fill="#1D4E89" />
          <rect x="412" y="225" width="84" height="7" rx="2" fill="#FFFFFF" />
          <Callout cx={102} cy={64} num={1} tx={82} ty={64} />
          <Callout cx={596} cy={146} num={2} tx={565} ty={146} />
          <Callout cx={256} cy={242} num={3} tx={236} ty={242} />
        </MockupFrame>
      );

    case 'admin-koordinat':
      return (
        <MockupFrame
          title="Ilustrasi Salin & Tempel Koordinat Google Maps"
          url="desakarangresik.web.id/admin/peta"
          legend={[
            { num: 1, label: 'Klik kanan titik di Google Maps & salin angka koordinat' },
            { num: 2, label: 'Tempel (Paste) di kolom koordinat SIDESA' },
            { num: 3, label: 'Latitude & Longitude otomatis terpecah' },
          ]}
        >
          {/* Left: Google Maps Step */}
          <rect x="24" y="24" width="252" height="262" rx="14" fill="#E8EFF8" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M24 170 Q130 120, 276 150" fill="none" stroke="#FFFFFF" strokeWidth="8" />
          <circle cx="144" cy="144" r="10" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="76" y="162" width="150" height="44" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="88" y="174" width="124" height="8" rx="2" fill="#0F2744" />
          <rect x="88" y="188" width="90" height="6" rx="2" fill="#1D4E89" />
          {/* Arrow Between */}
          <path d="M286 155 L322 155" stroke="#C2842D" strokeWidth="3" strokeLinecap="round" />
          <polygon points="320,148 334,155 320,162" fill="#C2842D" />
          {/* Right: SIDESA Form */}
          <rect x="344" y="24" width="272" height="262" rx="14" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="366" y="44" width="150" height="11" rx="3" fill="#0F2744" />
          {/* Paste Box */}
          <rect x="366" y="72" width="228" height="62" rx="10" fill="#F3E5CF" stroke="#C2842D" strokeDasharray="4 3" />
          <rect x="380" y="84" width="146" height="7" rx="2" fill="#92400E" />
          <rect x="380" y="98" width="200" height="24" rx="6" fill="#FFFFFF" />
          <text x="390" y="114" fontSize="10" fill="#0F2744" fontFamily="monospace">
            -7.176389, 108.163889
          </text>
          {/* Auto-filled Lat & Lng */}
          <rect x="366" y="156" width="108" height="46" rx="9" fill="#F8F9FB" stroke="#1D4E89" />
          <text x="376" y="172" fontSize="9" fill="#575E59" fontFamily="sans-serif">Latitude</text>
          <text x="376" y="190" fontSize="10" fill="#1D4E89" fontFamily="monospace" fontWeight="700">-7.176389</text>
          <rect x="486" y="156" width="108" height="46" rx="9" fill="#F8F9FB" stroke="#1D4E89" />
          <text x="496" y="172" fontSize="9" fill="#575E59" fontFamily="sans-serif">Longitude</text>
          <text x="496" y="190" fontSize="10" fill="#1D4E89" fontFamily="monospace" fontWeight="700">108.163889</text>
          <rect x="486" y="228" width="108" height="32" rx="9" fill="#1D4E89" />
          <Callout cx={246} cy={184} num={1} tx={226} ty={184} />
          <Callout cx={596} cy={103} num={2} tx={576} ty={103} />
          <Callout cx={596} cy={179} num={3} tx={576} ty={179} />
        </MockupFrame>
      );

    case 'admin-umkm':
      return (
        <MockupFrame
          title="Ilustrasi Kelola UMKM, Auto-Format WA & Kompres Foto"
          url="desakarangresik.web.id/admin/umkm"
          legend={[
            { num: 1, label: 'Tombol Export CSV & Tambah UMKM' },
            { num: 2, label: 'Input No WA (08.. otomatis jadi 628..)' },
            { num: 3, label: 'Upload foto (otomatis terkompres <400KB)' },
          ]}
        >
          {/* Header Row */}
          <rect x="24" y="20" width="190" height="14" rx="4" fill="#0F2744" />
          <rect x="412" y="16" width="92" height="26" rx="8" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="514" y="16" width="102" height="26" rx="8" fill="#1D4E89" />
          {/* Modal Preview */}
          <rect x="44" y="58" width="552" height="232" rx="14" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="44" y="58" width="552" height="38" rx="14" fill="#F8F9FB" />
          <rect x="64" y="72" width="140" height="10" rx="3" fill="#0F2744" />
          {/* Form Fields */}
          <rect x="64" y="110" width="246" height="30" rx="8" fill="#F8F9FB" stroke="#DCE3EC" />
          <rect x="330" y="110" width="246" height="30" rx="8" fill="#F8F9FB" stroke="#DCE3EC" />
          {/* WA Field Highlight */}
          <rect x="64" y="156" width="246" height="44" rx="9" fill="#DCFCE7" stroke="#15803D" />
          <text x="76" y="173" fontSize="9" fill="#166534" fontFamily="sans-serif" fontWeight="700">WhatsApp (Auto 628...)</text>
          <text x="76" y="190" fontSize="10" fill="#14532D" fontFamily="monospace">0812-3456-7890 → 6281234567890</text>
          {/* Upload Foto Box */}
          <rect x="330" y="156" width="246" height="44" rx="9" fill="#F8F9FB" stroke="#1D4E89" strokeDasharray="4 3" />
          <text x="346" y="176" fontSize="9" fill="#0F2744" fontFamily="sans-serif" fontWeight="700">Unggah Foto Produk</text>
          <text x="346" y="190" fontSize="8.5" fill="#575E59" fontFamily="sans-serif">JPG/PNG/WebP • Auto-kompres</text>
          {/* Footer */}
          <rect x="476" y="246" width="100" height="28" rx="8" fill="#1D4E89" />
          <Callout cx={514} cy={52} num={1} tx={514} ty={42} />
          <Callout cx={50} cy={178} num={2} tx={64} ty={178} />
          <Callout cx={596} cy={178} num={3} tx={576} ty={178} />
        </MockupFrame>
      );

    case 'admin-berita':
      return (
        <MockupFrame
          title="Ilustrasi Editor Berita Editorial & Multi-Foto"
          url="desakarangresik.web.id/admin/berita"
          legend={[
            { num: 1, label: 'Toolbar format (##, **, >, -) & tab Pratinjau' },
            { num: 2, label: 'Sisip foto di tengah paragraf artikel' },
            { num: 3, label: 'Galeri foto tambahan & toggle Publish/Draft' },
          ]}
        >
          <rect x="24" y="18" width="592" height="274" rx="14" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          {/* Toolbar Row */}
          <rect x="42" y="34" width="556" height="32" rx="8" fill="#F8F9FB" stroke="#DCE3EC" />
          {['##', 'B', '"', '•'].map((lbl, i) => (
            <g key={lbl} transform={`translate(${52 + i * 32}, 40)`}>
              <rect width="26" height="20" rx="5" fill="#FFFFFF" stroke="#DCE3EC" />
              <text x="13" y="14" textAnchor="middle" fontSize="10" fill="#0F2744" fontWeight="700">{lbl}</text>
            </g>
          ))}
          <rect x="190" y="40" width="110" height="20" rx="5" fill="#DCE8F7" />
          <text x="245" y="53" textAnchor="middle" fontSize="9" fill="#1D4E89" fontWeight="700">+ Sisip Foto</text>
          {/* Write / Preview Switch */}
          <rect x="482" y="40" width="52" height="20" rx="5" fill="#1D4E89" />
          <rect x="538" y="40" width="52" height="20" rx="5" fill="#FFFFFF" stroke="#DCE3EC" />
          {/* Textarea */}
          <rect x="42" y="76" width="556" height="106" rx="10" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="56" y="90" width="180" height="9" rx="2" fill="#0F2744" />
          <rect x="56" y="108" width="440" height="6" rx="2" fill="#94A3B8" />
          <rect x="56" y="120" width="400" height="6" rx="2" fill="#94A3B8" />
          <rect x="56" y="138" width="260" height="26" rx="6" fill="#F3E5CF" />
          <text x="66" y="154" fontSize="9" fill="#92400E" fontFamily="monospace">![Keterangan foto](url-foto)</text>
          {/* Multi-Foto Gallery Strip */}
          <rect x="42" y="196" width="330" height="78" rx="10" fill="#F8F9FB" stroke="#DCE3EC" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={54 + i * 74} y="218" width="64" height="44" rx="7" fill="#DCE8F7" />
          ))}
          {/* Publish Toggle */}
          <rect x="388" y="196" width="210" height="78" rx="10" fill="#F8F9FB" stroke="#DCE3EC" />
          <rect x="404" y="214" width="16" height="16" rx="4" fill="#1D4E89" />
          <rect x="428" y="218" width="120" height="8" rx="2" fill="#0F2744" />
          <rect x="404" y="242" width="178" height="22" rx="7" fill="#1D4E89" />
          <Callout cx={564} cy={22} num={1} tx={564} ty={40} />
          <Callout cx={245} cy={22} num={2} tx={245} ty={40} />
          <Callout cx={596} cy={235} num={3} tx={576} ty={235} />
        </MockupFrame>
      );

    case 'admin-profil':
      return (
        <MockupFrame
          title="Ilustrasi Kelola Profil, Foto Hero HD & Rincian APBDes"
          url="desakarangresik.web.id/admin/profil-desa"
          legend={[
            { num: 1, label: '4 Tab Update-Only (aman dari hapus tak sengaja)' },
            { num: 2, label: 'Upload multi-foto Hero HD + atur urutan slide' },
            { num: 3, label: 'Editor Rincian Pendapatan & Belanja APBDes' },
          ]}
        >
          {/* 4 Tabs */}
          {['Identitas & Hero', 'Sejarah & Visi', 'Demografi', 'APBDes'].map((t, i) => (
            <g key={t} transform={`translate(${24 + i * 148}, 20)`}>
              <rect
                width="138"
                height="28"
                rx="9"
                fill={i === 0 ? '#1D4E89' : '#FFFFFF'}
                stroke="#DCE3EC"
              />
              <text
                x="69"
                y="18"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill={i === 0 ? '#FFFFFF' : '#181C19'}
              >
                {t}
              </text>
            </g>
          ))}
          {/* Hero Multi-Photo Upload Section */}
          <rect x="24" y="62" width="592" height="114" rx="12" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="40" y="76" width="180" height="9" rx="3" fill="#0F2744" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${40 + i * 140}, 96)`}>
              <rect width="128" height="66" rx="8" fill="#0F2744" opacity={0.85 - i * 0.15} />
              <rect x="8" y="8" width="38" height="14" rx="7" fill="#C2842D" />
            </g>
          ))}
          <rect x="460" y="96" width="140" height="66" rx="8" fill="#F8F9FB" stroke="#1D4E89" strokeDasharray="4 3" />
          <text x="530" y="132" textAnchor="middle" fontSize="9.5" fill="#1D4E89" fontWeight="700">+ Tambah Hero HD</text>
          {/* APBDes Rincian Section */}
          <rect x="24" y="190" width="592" height="100" rx="12" fill="#F8F9FB" stroke="#DCE3EC" strokeWidth="1.5" />
          <rect x="40" y="204" width="210" height="9" rx="3" fill="#0F2744" />
          <rect x="40" y="224" width="260" height="22" rx="6" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="312" y="224" width="136" height="22" rx="6" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="460" y="224" width="136" height="22" rx="6" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="40" y="254" width="260" height="22" rx="6" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="312" y="254" width="136" height="22" rx="6" fill="#FFFFFF" stroke="#DCE3EC" />
          <rect x="460" y="254" width="136" height="22" rx="6" fill="#FFFFFF" stroke="#DCE3EC" />
          <Callout cx={596} cy={34} num={1} tx={565} ty={34} />
          <Callout cx={596} cy={128} num={2} tx={576} ty={128} />
          <Callout cx={596} cy={240} num={3} tx={576} ty={240} />
        </MockupFrame>
      );

    case 'admin-qrcode':
      return (
        <MockupFrame
          title="Ilustrasi Generator Poster QR Code Siap Cetak"
          url="desakarangresik.web.id/admin/dashboard"
          legend={[
            { num: 1, label: 'Domain website & pilih halaman tujuan QR' },
            { num: 2, label: 'Pratinjau QR Code otomatis' },
            { num: 3, label: 'Unduh Poster PNG siap cetak untuk mading desa' },
          ]}
        >
          <rect x="24" y="20" width="592" height="270" rx="14" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.5" />
          {/* Left Controls */}
          <rect x="44" y="40" width="210" height="12" rx="3" fill="#0F2744" />
          <rect x="44" y="66" width="320" height="28" rx="8" fill="#F8F9FB" stroke="#DCE3EC" />
          <text x="56" y="84" fontSize="9.5" fill="#1D4E89" fontFamily="monospace">https://desakarangresik.web.id</text>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={44 + (i % 2) * 164}
              y={108 + Math.floor(i / 2) * 34}
              width="156"
              height="26"
              rx="8"
              fill={i === 0 ? '#DCE8F7' : '#FFFFFF'}
              stroke={i === 0 ? '#1D4E89' : '#DCE3EC'}
            />
          ))}
          <rect x="44" y="204" width="162" height="32" rx="9" fill="#1D4E89" />
          <rect x="216" y="204" width="148" height="32" rx="9" fill="#F8F9FB" stroke="#DCE3EC" />
          {/* Right QR Preview */}
          <rect x="392" y="40" width="204" height="230" rx="12" fill="#F8F9FB" stroke="#DCE3EC" strokeDasharray="4 3" />
          <rect x="434" y="64" width="120" height="120" rx="10" fill="#FFFFFF" stroke="#DCE3EC" />
          {/* Stylized QR Squares */}
          <rect x="446" y="76" width="28" height="28" rx="3" fill="#0F2744" />
          <rect x="514" y="76" width="28" height="28" rx="3" fill="#0F2744" />
          <rect x="446" y="144" width="28" height="28" rx="3" fill="#0F2744" />
          <rect x="484" y="114" width="20" height="20" rx="2" fill="#1D4E89" />
          <rect x="514" y="144" width="28" height="28" rx="3" fill="#C2842D" />
          <rect x="446" y="200" width="96" height="8" rx="2" fill="#0F2744" />
          <rect x="434" y="216" width="120" height="6" rx="2" fill="#94A3B8" />
          <Callout cx={370} cy={120} num={1} tx={348} ty={120} />
          <Callout cx={596} cy={124} num={2} tx={554} ty={124} />
          <Callout cx={125} cy={262} num={3} tx={125} ty={236} />
        </MockupFrame>
      );
  }
}
