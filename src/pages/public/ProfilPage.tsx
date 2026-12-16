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
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Profil */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <VillageLogo
            logoUrl={identitas.logo_url || undefined}
            className="h-20 w-20 shrink-0"
          />
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Profil & Transparansi Desa
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {identitas.nama_desa}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {identitas.kecamatan}, {identitas.kabupaten}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                {identitas.alamat}
              </span>
              {identitas.telepon && identitas.telepon !== '-' && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  {identitas.telepon}
                </span>
              )}
              {identitas.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-emerald-700" />
                  {identitas.email}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sejarah & Batas Wilayah */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 text-emerald-700">
            <Building2 className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900">Sejarah Singkat Desa</h2>
          </div>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {profil.sejarah}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-700">
            <Compass className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900">Geografis & Batas</h2>
          </div>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Luas Wilayah</dt>
              <dd className="font-semibold text-slate-900">{profil.luas_wilayah}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Batas Utara</dt>
              <dd className="text-right font-medium text-slate-800">{profil.batas_utara}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Batas Selatan</dt>
              <dd className="text-right font-medium text-slate-800">{profil.batas_selatan}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Batas Timur</dt>
              <dd className="text-right font-medium text-slate-800">{profil.batas_timur}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Batas Barat</dt>
              <dd className="text-right font-medium text-slate-800">{profil.batas_barat}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-700 p-6 text-white shadow-sm">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-amber-300" />
            <h2 className="text-lg font-bold">Visi Desa</h2>
          </div>
          <p className="mt-4 text-base font-medium leading-relaxed text-emerald-50">
            &ldquo;{profil.visi}&rdquo;
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900">Misi Desa</h2>
          </div>
          <ol className="mt-4 space-y-2.5 text-sm text-slate-600">
            {profil.misi.map((item, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Struktur Perangkat Desa */}
      <section>
        <div className="mb-5">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Pemerintahan
          </span>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Struktur Perangkat Desa
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {perangkat.map((p) => (
            <div
              key={p.id}
              className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm"
            >
              {p.foto_url ? (
                <img
                  src={p.foto_url}
                  alt={p.nama}
                  className="h-24 w-24 rounded-full object-cover ring-4 ring-emerald-50"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <UserCircle2 className="h-14 w-14" />
                </div>
              )}
              <h3 className="mt-4 text-sm font-bold text-slate-900">{p.nama}</h3>
              <span className="mt-1 rounded-full bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-700">
                {p.jabatan}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Demografi Penduduk */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-700" />
            <h2 className="text-xl font-bold text-slate-900">
              Infografis Demografi Penduduk
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Data Tahun {demografi.tahun}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-xs font-medium text-emerald-800">Total Penduduk</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">
              {formatNumber(demografi.total_penduduk)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 p-4">
            <p className="text-xs font-medium text-slate-600">Jumlah KK</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {formatNumber(demografi.total_kk)}
            </p>
          </div>
          <div className="rounded-xl bg-sky-50 p-4">
            <p className="text-xs font-medium text-sky-800">Laki-laki ({pctLaki}%)</p>
            <p className="mt-1 text-2xl font-extrabold text-sky-900">
              {formatNumber(demografi.laki_laki)}
            </p>
          </div>
          <div className="rounded-xl bg-rose-50 p-4">
            <p className="text-xs font-medium text-rose-800">
              Perempuan ({pctPerempuan}%)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-rose-900">
              {formatNumber(demografi.perempuan)}
            </p>
          </div>
        </div>

        {/* Rasio Gender Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-600">
            <span>Laki-laki ({pctLaki}%)</span>
            <span>Perempuan ({pctPerempuan}%)</span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="bg-sky-600" style={{ width: `${pctLaki}%` }} />
            <div className="bg-rose-500" style={{ width: `${pctPerempuan}%` }} />
          </div>
        </div>

        {/* Sebaran per Dusun */}
        {demografi.dusun.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-bold text-slate-800">
              Sebaran Penduduk per Dusun
            </h3>
            <div className="mt-3 space-y-3">
              {demografi.dusun.map((d, idx) => {
                const widthPct = Math.round((d.jumlah / maxDusun) * 100);
                return (
                  <div key={idx}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{d.nama}</span>
                      <span className="font-semibold text-slate-900">
                        {formatNumber(d.jumlah)} jiwa
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600"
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
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-amber-600" />
            <h2 className="text-xl font-bold text-slate-900">
              Transparansi APBDes
            </h2>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            Tahun Anggaran {apbdes.tahun}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Pendapatan Desa
            </p>
            <p className="mt-2 text-xl font-extrabold text-emerald-900 sm:text-2xl">
              {formatRupiah(apbdes.pendapatan)}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
              Belanja Desa
            </p>
            <p className="mt-2 text-xl font-extrabold text-amber-900 sm:text-2xl">
              {formatRupiah(apbdes.belanja)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Pembiayaan / Surplus
            </p>
            <p className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {formatRupiah(apbdes.pembiayaan || surplus)}
            </p>
          </div>
        </div>

        {apbdes.infografis_url && (
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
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
