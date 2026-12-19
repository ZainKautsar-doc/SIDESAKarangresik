import { useEffect, useState } from 'react';
import {
  Building2,
  Compass,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  UserCircle2,
  Users,
  Wallet,
} from 'lucide-react';
import { CardSkeleton } from '../../components/common/Skeleton';
import { VillageLogo } from '../../components/common/VillageLogo';
import { usePageMeta } from '../../hooks/usePageMeta';
import { fetchAllInfoDesa, fetchPublicPerangkat } from '../../lib/publicData';
import type {
  InfoApbdes,
  InfoDemografi,
  InfoIdentitas,
  InfoProfil,
  PerangkatDesa,
} from '../../types/database';
import { formatNumber, formatRupiah } from '../../utils/formatters';

export function ProfilPage() {
  usePageMeta(
    'Profil & Transparansi Desa',
    'Sejarah, visi misi, struktur perangkat desa, demografi penduduk, dan transparansi APBDes Desa Karangresik.'
  );

  const [loading, setLoading] = useState(true);
  const [identitas, setIdentitas] = useState<InfoIdentitas | null>(null);
  const [profil, setProfil] = useState<InfoProfil | null>(null);
  const [demografi, setDemografi] = useState<InfoDemografi | null>(null);
  const [apbdes, setApbdes] = useState<InfoApbdes | null>(null);
  const [perangkat, setPerangkat] = useState<PerangkatDesa[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [info, perangkatData] = await Promise.all([
        fetchAllInfoDesa(),
        fetchPublicPerangkat(),
      ]);
      if (!active) return;
      setIdentitas(info.identitas);
      setProfil(info.profil);
      setDemografi(info.demografi);
      setApbdes(info.apbdes);
      setPerangkat(perangkatData);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !identitas || !profil || !demografi || !apbdes) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <CardSkeleton count={3} />
      </div>
    );
  }

  const totalGender = Math.max(demografi.laki_laki + demografi.perempuan, 1);
  const pctLaki = Math.round((demografi.laki_laki / totalGender) * 100);
  const pctPerempuan = 100 - pctLaki;
  const maxDusun = Math.max(...demografi.dusun.map((d) => d.jumlah), 1);
  const surplus = apbdes.pendapatan - apbdes.belanja;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <section className="rounded-2xl border border-paper-line bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <VillageLogo
            logoUrl={identitas.logo_url || undefined}
            className="h-20 w-20 shrink-0"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ochre-700">
              Profil &amp; Transparansi Pemerintahan
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              {identitas.nama_desa}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {identitas.kecamatan}, {identitas.kabupaten}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-forest-700" />
                {identitas.alamat}
              </span>
              {identitas.telepon && identitas.telepon !== '-' && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-forest-700" />
                  {identitas.telepon}
                </span>
              )}
              {identitas.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-forest-700" />
                  {identitas.email}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sejarah & Batas Wilayah */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-paper-line bg-white p-6 sm:p-7 lg:col-span-2">
          <div className="flex items-center gap-2 text-forest-700">
            <Building2 className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Riwayat Wilayah
            </span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
            Sejarah Singkat Desa
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
            {profil.sejarah}
          </p>
        </div>

        <div className="rounded-2xl border border-paper-line bg-white p-6 sm:p-7">
          <div className="flex items-center gap-2 text-forest-700">
            <Compass className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Geografis
            </span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
            Batas Wilayah
          </h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2">
              <dt className="text-ink-subtle">Luas Wilayah</dt>
              <dd className="font-mono font-semibold text-ink">
                {profil.luas_wilayah}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2">
              <dt className="text-ink-subtle">Utara</dt>
              <dd className="text-right font-medium text-ink">
                {profil.batas_utara}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2">
              <dt className="text-ink-subtle">Selatan</dt>
              <dd className="text-right font-medium text-ink">
                {profil.batas_selatan}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2">
              <dt className="text-ink-subtle">Timur</dt>
              <dd className="text-right font-medium text-ink">
                {profil.batas_timur}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-subtle">Barat</dt>
              <dd className="text-right font-medium text-ink">
                {profil.batas_barat}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="grid gap-6 md:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl bg-forest-900 p-7 text-white md:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-ochre-100">
              <Target className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                Visi Pemerintahan
              </span>
            </div>
            <blockquote className="mt-4 font-serif text-2xl font-medium italic leading-relaxed text-forest-50">
              &ldquo;{profil.visi}&rdquo;
            </blockquote>
          </div>
          <p className="mt-6 border-t border-forest-800 pt-4 text-xs text-forest-200/70">
            Pemerintah {identitas.nama_desa}
          </p>
        </div>

        <div className="rounded-2xl border border-paper-line bg-white p-7 md:col-span-7">
          <div className="flex items-center gap-2 text-forest-700">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Misi Pembangunan
            </span>
          </div>
          <ol className="mt-4 space-y-3 text-sm text-ink-muted">
            {profil.misi.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="mt-0.5 font-mono text-xs font-semibold text-ochre-700">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="leading-relaxed text-ink">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Struktur Perangkat Desa */}
      <section>
        <div className="mb-6 border-b border-paper-line pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ochre-700">
            Aparatur Pemerintahan
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Struktur Perangkat Desa
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {perangkat.map((p) => (
            <div
              key={p.id}
              className="flex flex-col items-center rounded-2xl border border-paper-line bg-white p-6 text-center"
            >
              {p.foto_url ? (
                <img
                  src={p.foto_url}
                  alt={p.nama}
                  className="h-24 w-24 rounded-full object-cover ring-4 ring-paper"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-forest-50 text-forest-700/70">
                  <UserCircle2 className="h-14 w-14" />
                </div>
              )}
              <h3 className="mt-4 font-serif text-base font-semibold text-ink">
                {p.nama}
              </h3>
              <span className="mt-1.5 rounded-md bg-ochre-50 px-2.5 py-0.5 text-xs font-semibold text-ochre-700">
                {p.jabatan}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Demografi Penduduk */}
      <section
        id="demografi"
        className="scroll-mt-24 rounded-2xl border border-paper-line bg-white p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700">
              <Users className="h-3.5 w-3.5" />
              Kependudukan
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Infografis Demografi Penduduk
            </h2>
          </div>
          <span className="rounded-md bg-paper px-3 py-1 font-mono text-xs font-semibold text-ink-muted">
            TAHUN {demografi.tahun}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-paper-line bg-paper/50 p-4">
            <p className="text-xs font-medium text-ink-subtle">Total Penduduk</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-forest-800">
              {formatNumber(demografi.total_penduduk)}
            </p>
          </div>
          <div className="rounded-xl border border-paper-line bg-paper/50 p-4">
            <p className="text-xs font-medium text-ink-subtle">Jumlah KK</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink">
              {formatNumber(demografi.total_kk)}
            </p>
          </div>
          <div className="rounded-xl border border-paper-line bg-paper/50 p-4">
            <p className="text-xs font-medium text-ink-subtle">
              Laki-laki ({pctLaki}%)
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink">
              {formatNumber(demografi.laki_laki)}
            </p>
          </div>
          <div className="rounded-xl border border-paper-line bg-paper/50 p-4">
            <p className="text-xs font-medium text-ink-subtle">
              Perempuan ({pctPerempuan}%)
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink">
              {formatNumber(demografi.perempuan)}
            </p>
          </div>
        </div>

        {/* Rasio Gender Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-ink-muted">
            <span>Laki-laki ({pctLaki}%)</span>
            <span>Perempuan ({pctPerempuan}%)</span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-paper-warm">
            <div className="bg-forest-700" style={{ width: `${pctLaki}%` }} />
            <div className="bg-ochre-600" style={{ width: `${pctPerempuan}%` }} />
          </div>
        </div>

        {/* Sebaran per Dusun */}
        {demografi.dusun.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Sebaran Penduduk per Dusun
            </h3>
            <div className="mt-3 space-y-3">
              {demografi.dusun.map((d, idx) => {
                const widthPct = Math.round((d.jumlah / maxDusun) * 100);
                return (
                  <div key={idx}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-medium text-ink">{d.nama}</span>
                      <span className="font-mono font-semibold text-forest-800">
                        {formatNumber(d.jumlah)} jiwa
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-paper-warm">
                      <div
                        className="h-full rounded-full bg-forest-700"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Transparansi APBDes */}
      <section
        id="apbdes"
        className="scroll-mt-24 rounded-2xl border border-paper-line bg-white p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ochre-700">
              <Wallet className="h-3.5 w-3.5" />
              Keuangan Desa
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Transparansi APBDes
            </h2>
          </div>
          <span className="rounded-md bg-ochre-50 px-3 py-1 font-mono text-xs font-semibold text-ochre-700">
            TAHUN ANGGARAN {apbdes.tahun}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-forest-200 bg-forest-50/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-800">
              Pendapatan Desa
            </p>
            <p className="mt-2 font-mono text-xl font-bold text-forest-900 sm:text-2xl">
              {formatRupiah(apbdes.pendapatan)}
            </p>
          </div>
          <div className="rounded-xl border border-ochre-100 bg-ochre-50/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ochre-700">
              Belanja Desa
            </p>
            <p className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">
              {formatRupiah(apbdes.belanja)}
            </p>
          </div>
          <div className="rounded-xl border border-paper-line bg-paper/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Pembiayaan / Surplus
            </p>
            <p className="mt-2 font-mono text-xl font-bold text-ink sm:text-2xl">
              {formatRupiah(apbdes.pembiayaan || surplus)}
            </p>
          </div>
        </div>

        {/* Rincian Penggunaan Belanja per Bidang */}
        {apbdes.rincian_belanja && apbdes.rincian_belanja.length > 0 && (
          <div className="mt-8 border-t border-paper-line pt-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-serif text-xl font-semibold text-ink">
                  Rincian Penggunaan Belanja Desa per Bidang
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Perbandingan anggaran dan realisasi serapan untuk setiap bidang
                  pembangunan &amp; pelayanan warga.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-forest-700">
                Total Realisasi:{' '}
                {formatRupiah(
                  apbdes.rincian_belanja.reduce(
                    (acc, item) => acc + (item.realisasi || 0),
                    0
                  )
                )}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {apbdes.rincian_belanja.map((item, idx) => {
                const serapanPct =
                  item.anggaran > 0
                    ? Math.min(
                        100,
                        Math.round((item.realisasi / item.anggaran) * 100)
                      )
                    : 0;
                const porsiPct =
                  apbdes.belanja > 0
                    ? Math.round((item.anggaran / apbdes.belanja) * 100)
                    : 0;

                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-paper-line bg-paper/40 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-ochre-700">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h4 className="font-serif text-base font-semibold text-ink">
                            {item.bidang}
                          </h4>
                          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-medium text-ink-subtle ring-1 ring-paper-line">
                            {porsiPct}% dari APBDes
                          </span>
                        </div>
                        {item.uraian && (
                          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                            {item.uraian}
                          </p>
                        )}
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-mono text-sm font-bold text-forest-900">
                          {formatRupiah(item.anggaran)}
                        </p>
                        <p className="font-mono text-xs text-ink-subtle">
                          Realisasi: {formatRupiah(item.realisasi)} ({serapanPct}%)
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-paper-warm">
                      <div
                        className="h-full rounded-full bg-forest-700 transition-all"
                        style={{ width: `${serapanPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Rincian Sumber Pendapatan Desa */}
        {apbdes.rincian_pendapatan && apbdes.rincian_pendapatan.length > 0 && (
          <div className="mt-8 border-t border-paper-line pt-7">
            <h3 className="font-serif text-xl font-semibold text-ink">
              Rincian Sumber Pendapatan Desa
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Asal sumber dana penerimaan Desa Karangresik Tahun Anggaran{' '}
              {apbdes.tahun}.
            </p>

            <div className="mt-4 divide-y divide-paper-line rounded-xl border border-paper-line bg-paper/30">
              {apbdes.rincian_pendapatan.map((item, idx) => {
                const pct =
                  apbdes.pendapatan > 0
                    ? Math.round((item.jumlah / apbdes.pendapatan) * 100)
                    : 0;
                return (
                  <div
                    key={idx}
                    className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-ink">
                        {item.sumber}
                      </p>
                      <div className="mt-1.5 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-paper-warm">
                        <div
                          className="h-full rounded-full bg-ochre-600"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:text-right">
                      <span className="font-mono text-xs text-ink-subtle">
                        {pct}%
                      </span>
                      <span className="font-mono text-sm font-bold text-forest-900">
                        {formatRupiah(item.jumlah)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {apbdes.infografis_url && (
          <div className="mt-6 overflow-hidden rounded-xl border border-paper-line">
            <img
              src={apbdes.infografis_url}
              alt={`Infografis APBDes Tahun ${apbdes.tahun}`}
              className="w-full object-contain"
            />
          </div>
        )}
      </section>
    </div>
  );
}
