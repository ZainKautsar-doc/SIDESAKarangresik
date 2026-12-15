import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { InfoIdentitas } from '../../types/database';

interface VillageLogoProps {
  /** Override URL logo secara langsung tanpa query ke database */
  logoUrl?: string | null;
  /** Ukuran lebar & tinggi logo dalam class Tailwind (default: 'h-10 w-10') */
  className?: string;
  /** Nonaktifkan auto-fetch ke tabel info_desa jika tidak diperlukan */
  disableFetch?: boolean;
}

/**
 * Komponen terpusat untuk menampilkan Logo Desa Karangresik.
 * Otomatis merender URL logo dari tabel `info_desa` (key: 'identitas') jika tersedia,
 * atau menampilkan lambang perisai/padi-kapas vektor SVG bawaan sebagai placeholder.
 */
export function VillageLogo({
  logoUrl,
  className = 'h-10 w-10',
  disableFetch = false,
}: VillageLogoProps) {
  const [fetchedLogoUrl, setFetchedLogoUrl] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (logoUrl !== undefined || disableFetch || !isSupabaseConfigured) {
      return;
    }

    let active = true;

    async function fetchLogo() {
      const { data, error } = await supabase
        .from('info_desa')
        .select('konten')
        .eq('key', 'identitas')
        .maybeSingle();

      if (!active || error || !data?.konten) return;
      const identitas = data.konten as Partial<InfoIdentitas>;
      if (identitas.logo_url) {
        setFetchedLogoUrl(identitas.logo_url);
      }
    }

    fetchLogo();

    return () => {
      active = false;
    };
  }, [logoUrl, disableFetch]);

  const resolvedUrl = logoUrl !== undefined ? logoUrl : fetchedLogoUrl;

  if (resolvedUrl && !imgError) {
    return (
      <img
        src={resolvedUrl}
        alt="Logo Desa Karangresik"
        onError={() => setImgError(true)}
        className={`${className} rounded-lg object-contain`}
      />
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-label="Logo Desa Karangresik"
      className={className}
    >
      <path
        d="M32 4L8 14v18c0 14.5 10.2 26.8 24 30 13.8-3.2 24-15.5 24-30V14L32 4z"
        fill="#047857"
      />
      <path
        d="M32 9L13 17v15c0 11.7 8.1 21.7 19 24.5 10.9-2.8 19-12.8 19-24.5V17L32 9z"
        fill="#059669"
      />
      <path
        d="M32 18c-5 5-8 10.5-8 16a8 8 0 0016 0c0-5.5-3-11-8-16z"
        fill="#FDE68A"
      />
      <path
        d="M32 22v22M26 32l6 4 6-4M27 27l5 3 5-3"
        stroke="#047857"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="14" r="2.5" fill="#F59E0B" />
    </svg>
  );
}
