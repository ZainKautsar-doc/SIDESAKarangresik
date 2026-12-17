import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { InfoIdentitas } from '../../types/database';

interface VillageLogoProps {
  logoUrl?: string | null;
  className?: string;
  disableFetch?: boolean;
}

/**
 * Komponen terpusat untuk Logo Desa Karangresik.
 * Menampilkan URL logo resmi dari tabel `info_desa` jika tersedia,
 * atau perisai klasik hijau-hutan & emas sebagai placeholder terhormat.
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
      aria-label="Lambang Desa Karangresik"
      className={className}
    >
      <path
        d="M32 4L9 13.5v17.8c0 14.3 9.8 26.2 23 29.5 13.2-3.3 23-15.2 23-29.5V13.5L32 4z"
        fill="#14452F"
      />
      <path
        d="M32 8.2L13 16.1v15.2c0 11.7 7.9 21.5 19 24.4 11.1-2.9 19-12.7 19-24.4V16.1L32 8.2z"
        stroke="#C99746"
        strokeWidth="1.75"
        fill="#0F3524"
      />
      <path
        d="M32 17.5c-4.8 4.8-7.5 10-7.5 15.2a7.5 7.5 0 0015 0c0-5.2-2.7-10.4-7.5-15.2z"
        fill="#F5E8CE"
      />
      <path
        d="M32 21.5v21M26.8 31.5l5.2 3.5 5.2-3.5M27.8 26.8l4.2 2.8 4.2-2.8"
        stroke="#14452F"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="13.5" r="2.2" fill="#D4A14B" />
    </svg>
  );
}
