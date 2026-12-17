import {
  FALLBACK_AGENDA,
  FALLBACK_APBDES,
  FALLBACK_BERITA,
  FALLBACK_DEMOGRAFI,
  FALLBACK_FASUM,
  FALLBACK_GALERI,
  FALLBACK_IDENTITAS,
  FALLBACK_KONTAK,
  FALLBACK_LAYANAN,
  FALLBACK_PERANGKAT,
  FALLBACK_PROFIL,
  FALLBACK_UMKM,
} from '../data/fallbackData';
import type {
  Agenda,
  Berita,
  Fasum,
  GaleriItem,
  InfoApbdes,
  InfoDemografi,
  InfoDesaKey,
  InfoDesaMap,
  InfoIdentitas,
  InfoProfil,
  KontakPenting,
  LayananSurat,
  PerangkatDesa,
  Umkm,
} from '../types/database';
import { isSupabaseConfigured, supabase } from './supabase';

export async function fetchInfoDesa<K extends InfoDesaKey>(
  key: K
): Promise<InfoDesaMap[K]> {
  const defaults: InfoDesaMap = {
    identitas: FALLBACK_IDENTITAS,
    profil: FALLBACK_PROFIL,
    demografi: FALLBACK_DEMOGRAFI,
    apbdes: FALLBACK_APBDES,
  };

  if (!isSupabaseConfigured) return defaults[key];

  try {
    const { data, error } = await supabase
      .from('info_desa')
      .select('konten')
      .eq('key', key)
      .maybeSingle();

    if (error || !data?.konten) return defaults[key];
    return { ...defaults[key], ...(data.konten as Partial<InfoDesaMap[K]>) };
  } catch {
    return defaults[key];
  }
}

export async function fetchAllInfoDesa(): Promise<{
  identitas: InfoIdentitas;
  profil: InfoProfil;
  demografi: InfoDemografi;
  apbdes: InfoApbdes;
}> {
  if (!isSupabaseConfigured) {
    return {
      identitas: FALLBACK_IDENTITAS,
      profil: FALLBACK_PROFIL,
      demografi: FALLBACK_DEMOGRAFI,
      apbdes: FALLBACK_APBDES,
    };
  }

  try {
    const { data, error } = await supabase.from('info_desa').select('key, konten');
    if (error || !data || data.length === 0) {
      return {
        identitas: FALLBACK_IDENTITAS,
        profil: FALLBACK_PROFIL,
        demografi: FALLBACK_DEMOGRAFI,
        apbdes: FALLBACK_APBDES,
      };
    }

    const map = new Map(data.map((row) => [row.key, row.konten]));
    return {
      identitas: {
        ...FALLBACK_IDENTITAS,
        ...((map.get('identitas') as Partial<InfoIdentitas>) ?? {}),
      },
      profil: {
        ...FALLBACK_PROFIL,
        ...((map.get('profil') as Partial<InfoProfil>) ?? {}),
      },
      demografi: {
        ...FALLBACK_DEMOGRAFI,
        ...((map.get('demografi') as Partial<InfoDemografi>) ?? {}),
      },
      apbdes: {
        ...FALLBACK_APBDES,
        ...((map.get('apbdes') as Partial<InfoApbdes>) ?? {}),
      },
    };
  } catch {
    return {
      identitas: FALLBACK_IDENTITAS,
      profil: FALLBACK_PROFIL,
      demografi: FALLBACK_DEMOGRAFI,
      apbdes: FALLBACK_APBDES,
    };
  }
}

export async function fetchPublicUmkm(): Promise<Umkm[]> {
  if (!isSupabaseConfigured) return FALLBACK_UMKM;
  try {
    const { data, error } = await supabase
      .from('umkm')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return FALLBACK_UMKM;
    return data as Umkm[];
  } catch {
    return FALLBACK_UMKM;
  }
}

export async function fetchPublicFasum(): Promise<Fasum[]> {
  if (!isSupabaseConfigured) return FALLBACK_FASUM;
  try {
    const { data, error } = await supabase
      .from('fasum')
      .select('*')
      .order('nama', { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_FASUM;
    return data as Fasum[];
  } catch {
    return FALLBACK_FASUM;
  }
}

export async function fetchPublicLayanan(): Promise<LayananSurat[]> {
  if (!isSupabaseConfigured) return FALLBACK_LAYANAN;
  try {
    const { data, error } = await supabase
      .from('layanan_surat')
      .select('*')
      .order('created_at', { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_LAYANAN;
    return data as LayananSurat[];
  } catch {
    return FALLBACK_LAYANAN;
  }
}

export async function fetchPublicPerangkat(): Promise<PerangkatDesa[]> {
  if (!isSupabaseConfigured) return FALLBACK_PERANGKAT;
  try {
    const { data, error } = await supabase
      .from('perangkat_desa')
      .select('*')
      .order('urutan', { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_PERANGKAT;
    return data as PerangkatDesa[];
  } catch {
    return FALLBACK_PERANGKAT;
  }
}

export async function fetchPublishedBerita(): Promise<Berita[]> {
  if (!isSupabaseConfigured) return FALLBACK_BERITA;
  try {
    const { data, error } = await supabase
      .from('berita')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return FALLBACK_BERITA;
    return data as Berita[];
  } catch {
    return FALLBACK_BERITA;
  }
}

export async function fetchBeritaBySlug(slug: string): Promise<Berita | null> {
  if (!isSupabaseConfigured) {
    return FALLBACK_BERITA.find((b) => b.slug === slug) ?? null;
  }
  try {
    const { data, error } = await supabase
      .from('berita')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error || !data) {
      return FALLBACK_BERITA.find((b) => b.slug === slug) ?? null;
    }
    return data as Berita;
  } catch {
    return FALLBACK_BERITA.find((b) => b.slug === slug) ?? null;
  }
}

export async function fetchPublicAgenda(): Promise<Agenda[]> {
  if (!isSupabaseConfigured) return FALLBACK_AGENDA;
  try {
    const { data, error } = await supabase
      .from('agenda')
      .select('*')
      .order('tanggal', { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_AGENDA;
    return data as Agenda[];
  } catch {
    return FALLBACK_AGENDA;
  }
}

export async function fetchPublicGaleri(): Promise<GaleriItem[]> {
  if (!isSupabaseConfigured) return FALLBACK_GALERI;
  try {
    const { data, error } = await supabase
      .from('galeri')
      .select('*')
      .order('tanggal', { ascending: false });
    if (error || !data) return FALLBACK_GALERI;
    return data as GaleriItem[];
  } catch {
    return FALLBACK_GALERI;
  }
}

export async function fetchPublicKontak(): Promise<KontakPenting[]> {
  if (!isSupabaseConfigured) return FALLBACK_KONTAK;
  try {
    const { data, error } = await supabase
      .from('kontak_penting')
      .select('*')
      .order('urutan', { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_KONTAK;
    return data as KontakPenting[];
  } catch {
    return FALLBACK_KONTAK;
  }
}
