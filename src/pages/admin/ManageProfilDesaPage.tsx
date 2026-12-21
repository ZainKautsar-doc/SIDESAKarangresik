import { FormEvent, useEffect, useState } from 'react';
import {
  Building2,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useToast } from '../../components/common/ToastContext';
import { VillageLogo } from '../../components/common/VillageLogo';
import { usePageMeta } from '../../hooks/usePageMeta';
import {
  FALLBACK_APBDES,
  FALLBACK_DEMOGRAFI,
  FALLBACK_IDENTITAS,
  FALLBACK_PROFIL,
} from '../../data/fallbackData';
import { supabase } from '../../lib/supabase';
import type {
  InfoApbdes,
  InfoDemografi,
  InfoDesaKey,
  InfoIdentitas,
  InfoProfil,
} from '../../types/database';
import { deleteStorageFileByUrl, uploadCompressedImage } from '../../utils/storage';

type TabKey = InfoDesaKey;

export function ManageProfilDesaPage() {
  usePageMeta('Kelola Profil & APBDes');
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabKey>('identitas');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [identitas, setIdentitas] = useState<InfoIdentitas>(FALLBACK_IDENTITAS);
  const [savedLogoUrl, setSavedLogoUrl] = useState('');
  const [savedHeroUrls, setSavedHeroUrls] = useState<string[]>([]);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [profil, setProfil] = useState<InfoProfil>(FALLBACK_PROFIL);
  const [demografi, setDemografi] = useState<InfoDemografi>(FALLBACK_DEMOGRAFI);
  const [apbdes, setApbdes] = useState<InfoApbdes>(FALLBACK_APBDES);
  const [savedInfografisUrl, setSavedInfografisUrl] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      const { data } = await supabase.from('info_desa').select('key, konten');
      if (!active) return;
      if (data) {
        const map = new Map(data.map((r) => [r.key, r.konten]));
        if (map.get('identitas')) {
          const loadedIdentitas = {
            ...FALLBACK_IDENTITAS,
            ...(map.get('identitas') as Partial<InfoIdentitas>),
          };
          setIdentitas(loadedIdentitas);
          setSavedLogoUrl(loadedIdentitas.logo_url || '');
          setSavedHeroUrls(
            Array.isArray(loadedIdentitas.hero_urls)
              ? loadedIdentitas.hero_urls
              : []
          );
        }
        if (map.get('profil')) {
          setProfil({
            ...FALLBACK_PROFIL,
            ...(map.get('profil') as Partial<InfoProfil>),
          });
        }
        if (map.get('demografi')) {
          setDemografi({
            ...FALLBACK_DEMOGRAFI,
            ...(map.get('demografi') as Partial<InfoDemografi>),
          });
        }
        if (map.get('apbdes')) {
          const loadedApbdes = {
            ...FALLBACK_APBDES,
            ...(map.get('apbdes') as Partial<InfoApbdes>),
          };
          setApbdes(loadedApbdes);
          setSavedInfografisUrl(loadedApbdes.infografis_url || '');
        }
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function saveSection(key: InfoDesaKey, konten: unknown, label: string) {
    setSaving(true);
    const { error } = await supabase.from('info_desa').upsert(
      {
        key,
        konten,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );
    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan ${label}: ${error.message}`, 'error');
      return;
    }
    showToast(`${label} berhasil diperbarui.`, 'success');
  }

  async function handleLogoUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadCompressedImage(file, 'desa', 'logo');
      setIdentitas((prev) => ({ ...prev, logo_url: url }));
      showToast('Logo desa berhasil diunggah. Klik Simpan untuk menerapkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah logo', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleApbdesInfografisUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadCompressedImage(file, 'desa', 'apbdes');
      setApbdes((prev) => ({ ...prev, infografis_url: url }));
      showToast('Infografis APBDes berhasil diunggah.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal unggah infografis', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleHeroUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingHero(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        // Kualitas HD (max 1920px, ~950KB) agar foto Hero tetap jernih di layar laptop
        const url = await uploadCompressedImage(file, 'desa', 'hero', {
          maxWidth: 1920,
          maxSizeKB: 950,
          initialQuality: 0.92,
        });
        uploaded.push(url);
      }
      setIdentitas((prev) => ({
        ...prev,
        hero_urls: [...(prev.hero_urls ?? []), ...uploaded],
      }));
      showToast(
        `${uploaded.length} foto Hero berhasil diunggah. Klik Simpan Identitas untuk menerapkan.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal unggah foto Hero',
        'error'
      );
    } finally {
      setUploadingHero(false);
    }
  }

  function removeHeroPhoto(index: number) {
    setIdentitas((prev) => ({
      ...prev,
      hero_urls: (prev.hero_urls ?? []).filter((_, i) => i !== index),
    }));
  }

  async function handleSubmitIdentitas(e: FormEvent) {
    e.preventDefault();
    const prevLogo = savedLogoUrl;
    const prevHeroes = savedHeroUrls;
    const nextHeroes = identitas.hero_urls ?? [];

    await saveSection('identitas', identitas, 'Identitas & Kontak Desa');

    if (prevLogo && prevLogo !== identitas.logo_url) {
      await deleteStorageFileByUrl(prevLogo);
    }
    const removedHeroes = prevHeroes.filter((u) => !nextHeroes.includes(u));
    for (const oldUrl of removedHeroes) {
      await deleteStorageFileByUrl(oldUrl);
    }

    setSavedLogoUrl(identitas.logo_url || '');
    setSavedHeroUrls(nextHeroes);
  }

  function handleSubmitProfil(e: FormEvent) {
    e.preventDefault();
    const cleanedProfil: InfoProfil = {
      ...profil,
      misi: profil.misi.map((m) => m.trim()).filter(Boolean),
    };
    saveSection('profil', cleanedProfil, 'Profil & Visi-Misi Desa');
  }

  function handleSubmitDemografi(e: FormEvent) {
    e.preventDefault();
    saveSection('demografi', demografi, 'Data Demografi Penduduk');
  }

  async function handleSubmitApbdes(e: FormEvent) {
    e.preventDefault();
    const prevInfografis = savedInfografisUrl;
    await saveSection('apbdes', apbdes, 'Transparansi APBDes');
    if (prevInfografis && prevInfografis !== apbdes.infografis_url) {
      await deleteStorageFileByUrl(prevInfografis);
    }
    setSavedInfografisUrl(apbdes.infografis_url || '');
  }

  const tabs: { key: TabKey; label: string; icon: typeof Building2 }[] = [
    { key: 'identitas', label: 'Identitas & Logo', icon: Building2 },
    { key: 'profil', label: 'Sejarah & Visi-Misi', icon: Building2 },
    { key: 'demografi', label: 'Demografi', icon: Users },
    { key: 'apbdes', label: 'APBDes', icon: Wallet },
  ];

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-ink-subtle">
        <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
        Memuat data profil desa...
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
          Kelola Profil, Demografi & APBDes
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Perbarui informasi resmi Desa Karangresik (mode Update-Only agar data
          utama desa tetap aman).
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors sm:justify-start sm:px-4 sm:py-2 ${
                activeTab === tab.key
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'border border-paper-line bg-white text-ink hover:bg-forest-50 hover:text-forest-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Identitas & Logo */}
      {activeTab === 'identitas' && (
        <form
          onSubmit={handleSubmitIdentitas}
          className="space-y-5 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5">
            <VillageLogo
              logoUrl={identitas.logo_url || undefined}
              disableFetch
              className="h-16 w-16"
            />
            <div>
              <p className="text-sm font-bold text-ink">Logo Resmi Desa</p>
              <p className="text-xs text-ink-subtle">
                Unggah logo desa (PNG/JPG/WebP) atau biarkan kosong untuk logo SVG
                bawaan.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-paper-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper/60">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-700" />
                  ) : (
                    <Upload className="h-3.5 w-3.5 text-forest-700" />
                  )}
                  Unggah Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                  />
                </label>
                {identitas.logo_url && (
                  <button
                    type="button"
                    onClick={() => setIdentitas({ ...identitas, logo_url: '' })}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Reset ke default
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Nama Desa
              </label>
              <input
                required
                value={identitas.nama_desa}
                onChange={(e) =>
                  setIdentitas({ ...identitas, nama_desa: e.target.value })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Kecamatan
              </label>
              <input
                value={identitas.kecamatan}
                onChange={(e) =>
                  setIdentitas({ ...identitas, kecamatan: e.target.value })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Kabupaten / Kota
              </label>
              <input
                value={identitas.kabupaten}
                onChange={(e) =>
                  setIdentitas({ ...identitas, kabupaten: e.target.value })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Email Resmi
              </label>
              <input
                type="email"
                value={identitas.email}
                onChange={(e) => setIdentitas({ ...identitas, email: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Telepon Kantor
              </label>
              <input
                value={identitas.telepon}
                onChange={(e) =>
                  setIdentitas({ ...identitas, telepon: e.target.value })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Jam Pelayanan
              </label>
              <input
                value={identitas.jam_kerja}
                onChange={(e) =>
                  setIdentitas({ ...identitas, jam_kerja: e.target.value })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Alamat Kantor Desa
              </label>
              <input
                value={identitas.alamat}
                onChange={(e) => setIdentitas({ ...identitas, alamat: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Foto Sampul Hero Beranda (Bisa lebih dari 1 -> otomatis bergeser) */}
          <div className="rounded-xl border border-paper-line bg-paper/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-ink">
                  Foto Sampul Hero Beranda ({(identitas.hero_urls ?? []).length} foto)
                </p>
                <p className="text-xs text-ink-subtle">
                  Unggah 1 foto untuk latar statis, atau lebih dari 1 foto agar
                  otomatis bergeser halus di Beranda. Kosongkan untuk memakai foto bawaan.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-paper-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper">
                {uploadingHero ? (
                  <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-forest-700" />
                )}
                {uploadingHero ? 'Mengunggah...' : 'Tambah Foto Hero'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  disabled={uploadingHero}
                  onChange={(e) => {
                    handleHeroUpload(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {(identitas.hero_urls ?? []).length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {(identitas.hero_urls ?? []).map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-paper-line bg-white"
                  >
                    <img
                      src={url}
                      alt={`Hero Beranda ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-ink/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeHeroPhoto(idx)}
                      aria-label="Hapus foto hero"
                      className="absolute right-1.5 top-1.5 rounded-full bg-ink/75 p-1 text-white transition-colors hover:bg-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading || uploadingHero}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Identitas
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Profil, Sejarah & Visi-Misi */}
      {activeTab === 'profil' && (
        <form
          onSubmit={handleSubmitProfil}
          className="space-y-5 rounded-2xl border border-paper-line bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Sejarah Singkat Desa
            </label>
            <textarea
              rows={4}
              value={profil.sejarah}
              onChange={(e) => setProfil({ ...profil, sejarah: e.target.value })}
              className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Visi Desa
            </label>
            <textarea
              rows={2}
              value={profil.visi}
              onChange={(e) => setProfil({ ...profil, visi: e.target.value })}
              className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-paper-line bg-paper/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-ink">
                Poin-poin Misi Desa
              </label>
              <button
                type="button"
                onClick={() => setProfil({ ...profil, misi: [...profil.misi, ''] })}
                className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-forest-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Misi
              </button>
            </div>
            <div className="space-y-2">
              {profil.misi.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={item}
                    onChange={(e) => {
                      const next = [...profil.misi];
                      next[idx] = e.target.value;
                      setProfil({ ...profil, misi: next });
                    }}
                    className="flex-1 rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProfil({
                        ...profil,
                        misi: profil.misi.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Luas Wilayah
              </label>
              <input
                value={profil.luas_wilayah}
                onChange={(e) => setProfil({ ...profil, luas_wilayah: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Batas Utara
              </label>
              <input
                value={profil.batas_utara}
                onChange={(e) => setProfil({ ...profil, batas_utara: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Batas Selatan
              </label>
              <input
                value={profil.batas_selatan}
                onChange={(e) =>
                  setProfil({ ...profil, batas_selatan: e.target.value })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Batas Timur
              </label>
              <input
                value={profil.batas_timur}
                onChange={(e) => setProfil({ ...profil, batas_timur: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Batas Barat
              </label>
              <input
                value={profil.batas_barat}
                onChange={(e) => setProfil({ ...profil, batas_barat: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Profil
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Demografi */}
      {activeTab === 'demografi' && (
        <form
          onSubmit={handleSubmitDemografi}
          className="space-y-5 rounded-2xl border border-paper-line bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Tahun Data
              </label>
              <input
                value={demografi.tahun}
                onChange={(e) => setDemografi({ ...demografi, tahun: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Total Penduduk
              </label>
              <input
                type="number"
                min={0}
                value={demografi.total_penduduk}
                onChange={(e) =>
                  setDemografi({
                    ...demografi,
                    total_penduduk: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Total KK
              </label>
              <input
                type="number"
                min={0}
                value={demografi.total_kk}
                onChange={(e) =>
                  setDemografi({
                    ...demografi,
                    total_kk: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Laki-laki
              </label>
              <input
                type="number"
                min={0}
                value={demografi.laki_laki}
                onChange={(e) =>
                  setDemografi({
                    ...demografi,
                    laki_laki: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Perempuan
              </label>
              <input
                type="number"
                min={0}
                value={demografi.perempuan}
                onChange={(e) =>
                  setDemografi({
                    ...demografi,
                    perempuan: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-paper-line bg-paper/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <label className="text-xs font-semibold text-ink">
                Sebaran Penduduk per Dusun
              </label>
              <button
                type="button"
                onClick={() =>
                  setDemografi({
                    ...demografi,
                    dusun: [...demografi.dusun, { nama: '', jumlah: 0 }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-forest-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Dusun
              </button>
            </div>
            <div className="space-y-2.5 sm:space-y-2">
              {demografi.dusun.map((d, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-lg border border-paper-line/70 bg-white p-2.5 sm:grid sm:grid-cols-12 sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <input
                    placeholder="Nama Dusun"
                    value={d.nama}
                    onChange={(e) => {
                      const next = [...demografi.dusun];
                      next[idx] = { ...next[idx], nama: e.target.value };
                      setDemografi({ ...demografi, dusun: next });
                    }}
                    className="w-full rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm sm:col-span-7"
                  />
                  <div className="flex items-center gap-2 sm:col-span-5 sm:grid sm:grid-cols-5">
                    <input
                      type="number"
                      min={0}
                      placeholder="Jumlah"
                      value={d.jumlah}
                      onChange={(e) => {
                        const next = [...demografi.dusun];
                        next[idx] = {
                          ...next[idx],
                          jumlah: Number(e.target.value) || 0,
                        };
                        setDemografi({ ...demografi, dusun: next });
                      }}
                      className="flex-1 rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm sm:col-span-4"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDemografi({
                          ...demografi,
                          dusun: demografi.dusun.filter((_, i) => i !== idx),
                        })
                      }
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 sm:col-span-1 sm:h-auto sm:w-auto"
                      aria-label="Hapus dusun"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Demografi
            </button>
          </div>
        </form>
      )}

      {/* Tab 4: APBDes */}
      {activeTab === 'apbdes' && (
        <form
          onSubmit={handleSubmitApbdes}
          className="space-y-5 rounded-2xl border border-paper-line bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Tahun Anggaran
              </label>
              <input
                value={apbdes.tahun}
                onChange={(e) => setApbdes({ ...apbdes, tahun: e.target.value })}
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Pendapatan Desa (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={apbdes.pendapatan}
                onChange={(e) =>
                  setApbdes({ ...apbdes, pendapatan: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Belanja Desa (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={apbdes.belanja}
                onChange={(e) =>
                  setApbdes({ ...apbdes, belanja: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Pembiayaan / SilPA (Rp)
              </label>
              <input
                type="number"
                value={apbdes.pembiayaan}
                onChange={(e) =>
                  setApbdes({ ...apbdes, pembiayaan: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-paper-line px-3 py-2 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Rincian Belanja per Bidang */}
          <div className="rounded-xl border border-paper-line bg-paper/60 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="block text-xs font-semibold text-ink">
                  Rincian Penggunaan Belanja per Bidang
                </label>
                <p className="text-xs text-ink-subtle">
                  Ditampilkan detail di halaman Profil → Transparansi APBDes.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setApbdes({
                    ...apbdes,
                    rincian_belanja: [
                      ...(apbdes.rincian_belanja ?? []),
                      { bidang: '', uraian: '', anggaran: 0, realisasi: 0 },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-forest-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Bidang
              </button>
            </div>
            <div className="space-y-3">
              {(apbdes.rincian_belanja ?? []).map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-paper-line bg-white p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      placeholder="Nama Bidang (misal: Pelaksanaan Pembangunan Desa)"
                      value={item.bidang}
                      onChange={(e) => {
                        const next = [...(apbdes.rincian_belanja ?? [])];
                        next[idx] = { ...next[idx], bidang: e.target.value };
                        setApbdes({ ...apbdes, rincian_belanja: next });
                      }}
                      className="flex-1 rounded-lg border border-paper-line px-3 py-1.5 text-sm font-medium focus:border-forest-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setApbdes({
                          ...apbdes,
                          rincian_belanja: (apbdes.rincian_belanja ?? []).filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="Hapus bidang"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    placeholder="Uraian penggunaan (misal: perbaikan jalan dusun, Posyandu, drainase)"
                    value={item.uraian}
                    onChange={(e) => {
                      const next = [...(apbdes.rincian_belanja ?? [])];
                      next[idx] = { ...next[idx], uraian: e.target.value };
                      setApbdes({ ...apbdes, rincian_belanja: next });
                    }}
                    className="w-full rounded-lg border border-paper-line px-3 py-1.5 text-xs focus:border-forest-700 focus:outline-none"
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div>
                      <label className="text-xs text-ink-subtle">Anggaran (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={item.anggaran}
                        onChange={(e) => {
                          const next = [...(apbdes.rincian_belanja ?? [])];
                          next[idx] = {
                            ...next[idx],
                            anggaran: Number(e.target.value) || 0,
                          };
                          setApbdes({ ...apbdes, rincian_belanja: next });
                        }}
                        className="w-full rounded-lg border border-paper-line px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-ink-subtle">Realisasi (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={item.realisasi}
                        onChange={(e) => {
                          const next = [...(apbdes.rincian_belanja ?? [])];
                          next[idx] = {
                            ...next[idx],
                            realisasi: Number(e.target.value) || 0,
                          };
                          setApbdes({ ...apbdes, rincian_belanja: next });
                        }}
                        className="w-full rounded-lg border border-paper-line px-3 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rincian Sumber Pendapatan */}
          <div className="rounded-xl border border-paper-line bg-paper/60 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-ink">
                Rincian Sumber Pendapatan Desa
              </label>
              <button
                type="button"
                onClick={() =>
                  setApbdes({
                    ...apbdes,
                    rincian_pendapatan: [
                      ...(apbdes.rincian_pendapatan ?? []),
                      { sumber: '', jumlah: 0 },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-forest-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Sumber
              </button>
            </div>
            <div className="space-y-2.5 sm:space-y-2">
              {(apbdes.rincian_pendapatan ?? []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-lg border border-paper-line/70 bg-white p-2.5 sm:grid sm:grid-cols-12 sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <input
                    placeholder="Sumber Dana (misal: Dana Desa)"
                    value={item.sumber}
                    onChange={(e) => {
                      const next = [...(apbdes.rincian_pendapatan ?? [])];
                      next[idx] = { ...next[idx], sumber: e.target.value };
                      setApbdes({ ...apbdes, rincian_pendapatan: next });
                    }}
                    className="w-full rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm sm:col-span-7"
                  />
                  <div className="flex items-center gap-2 sm:col-span-5 sm:grid sm:grid-cols-5">
                    <input
                      type="number"
                      min={0}
                      placeholder="Jumlah (Rp)"
                      value={item.jumlah}
                      onChange={(e) => {
                        const next = [...(apbdes.rincian_pendapatan ?? [])];
                        next[idx] = {
                          ...next[idx],
                          jumlah: Number(e.target.value) || 0,
                        };
                        setApbdes({ ...apbdes, rincian_pendapatan: next });
                      }}
                      className="flex-1 rounded-lg border border-paper-line bg-white px-3 py-1.5 text-sm sm:col-span-4"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setApbdes({
                          ...apbdes,
                          rincian_pendapatan: (
                            apbdes.rincian_pendapatan ?? []
                          ).filter((_, i) => i !== idx),
                        })
                      }
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 sm:col-span-1 sm:h-auto sm:w-auto"
                      aria-label="Hapus sumber pendapatan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              Gambar Infografis APBDes (opsional, otomatis dikompres)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-paper-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper/60">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-forest-700" />
                ) : (
                  <Upload className="h-4 w-4 text-forest-700" />
                )}
                Unggah Infografis
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => handleApbdesInfografisUpload(e.target.files?.[0])}
                />
              </label>
              {apbdes.infografis_url && (
                <button
                  type="button"
                  onClick={() => setApbdes({ ...apbdes, infografis_url: '' })}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Hapus Infografis
                </button>
              )}
            </div>
            {apbdes.infografis_url && (
              <img
                src={apbdes.infografis_url}
                alt="Preview Infografis APBDes"
                className="mt-3 max-h-64 rounded-xl border border-paper-line object-contain"
              />
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan APBDes
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
