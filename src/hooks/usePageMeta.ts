import { useEffect } from 'react';

const SITE_BASE_URL = 'https://desakarangresik.web.id';
const HOME_TITLE =
  'Desa Karangresik — Website Resmi Pemerintah Desa Karangresik, Kec. Jamanis, Kab. Tasikmalaya';
const SITE_SUFFIX = 'Desa Karangresik (Kec. Jamanis, Kab. Tasikmalaya)';
const DEFAULT_DESCRIPTION =
  'Website Resmi Pemerintah Desa Karangresik, Kecamatan Jamanis, Kabupaten Tasikmalaya (46175) — Profil Desa, Layanan Administrasi, Transparansi APBDes, Peta Interaktif, Berita, dan Direktori UMKM.';

function setMetaAttr(selector: string, content: string) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', content);
}

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const resolvedTitle =
      !title || title.toLowerCase() === 'beranda'
        ? HOME_TITLE
        : `${title} — ${SITE_SUFFIX}`;
    const resolvedDesc = description || DEFAULT_DESCRIPTION;
    const currentPath =
      typeof window !== 'undefined' ? window.location.pathname : '/';
    const canonicalUrl = `${SITE_BASE_URL}${currentPath === '/' ? '/' : currentPath}`;

    document.title = resolvedTitle;
    setMetaAttr('meta[name="description"]', resolvedDesc);
    setMetaAttr('meta[property="og:title"]', resolvedTitle);
    setMetaAttr('meta[property="og:description"]', resolvedDesc);
    setMetaAttr('meta[property="og:url"]', canonicalUrl);
    setMetaAttr('meta[name="twitter:title"]', resolvedTitle);
    setMetaAttr('meta[name="twitter:description"]', resolvedDesc);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', canonicalUrl);
    }
  }, [title, description]);
}
