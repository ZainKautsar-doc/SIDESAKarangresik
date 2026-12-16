import { useEffect } from 'react';

const SITE_NAME = 'SIDESA KARANGRESIK';
const DEFAULT_DESCRIPTION =
  'Sistem Informasi Digital Desa Karangresik — Profil Desa, Layanan Administrasi, Peta Interaktif, Berita, dan Direktori UMKM.';

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE_NAME}` : SITE_NAME;

    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', description || DEFAULT_DESCRIPTION);
    }
  }, [title, description]);
}
