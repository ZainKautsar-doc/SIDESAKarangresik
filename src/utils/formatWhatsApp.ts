/**
 * Menormalisasi input nomor telepon/WhatsApp Indonesia ke format bersih '628xxxxxxxxxx'.
 * Contoh:
 * - '0812-3456-7890' -> '6281234567890'
 * - '+62 812 3456 7890' -> '6281234567890'
 * - '81234567890' -> '6281234567890'
 */
export function normalizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Menghasilkan URL WhatsApp (wa.me) lengkap dengan pesan otomatis untuk pemesanan UMKM.
 */
export function buildWhatsAppOrderUrl(
  noWa: string,
  namaUsaha: string,
  customMessage?: string
): string {
  const cleanNumber = normalizeWhatsAppNumber(noWa);
  const message =
    customMessage ??
    `Halo ${namaUsaha}, saya melihat katalog usaha Anda di website SIDESA Karangresik dan ingin menanyakan produk/layanan yang tersedia.`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
