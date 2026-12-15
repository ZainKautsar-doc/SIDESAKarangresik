/**
 * Mengubah judul berita menjadi slug URL ramah SEO.
 * Jika appendUniqueSuffix bernilai true, tambahkan akhiran acak 4 karakter
 * untuk mencegah tabrakan slug saat judul kembar.
 */
export function slugify(text: string, appendUniqueSuffix = false): string {
  const base = text
    .toString()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!appendUniqueSuffix) {
    return base;
  }

  const suffix = Math.random().toString(36).substring(2, 6);
  return base ? `${base}-${suffix}` : suffix;
}
