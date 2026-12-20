import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { compressImage, type CompressImageOptions } from './compressImage';

export type StorageBucket = 'umkm' | 'berita' | 'desa';

const ALLOWED_BUCKETS: StorageBucket[] = ['umkm', 'berita', 'desa'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_BYTES = 10 * 1024 * 1024; // 10MB sebelum kompresi
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2MB sesuai batas bucket Supabase

/**
 * Mengompres gambar di sisi klien (target <= 400KB, max lebar 1200px)
 * lalu mengunggahnya ke Supabase Storage bucket yang ditentukan.
 * Mengembalikan URL publik gambar hasil unggahan.
 */
export async function uploadCompressedImage(
  file: File,
  bucket: StorageBucket,
  folder = '',
  compressOptions: CompressImageOptions = {}
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase belum dikonfigurasi. Tidak dapat mengunggah gambar.'
    );
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error(
      'Format file tidak didukung. Gunakan gambar JPG, PNG, atau WebP.'
    );
  }

  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Ukuran file terlalu besar (maksimal 10MB sebelum kompresi).');
  }

  const compressed = await compressImage(file, {
    maxWidth: 1200,
    maxSizeKB: 400,
    initialQuality: 0.85,
    mimeType: 'image/jpeg',
    ...compressOptions,
  });

  if (compressed.size > MAX_UPLOAD_BYTES) {
    throw new Error('Hasil kompresi gambar masih melebihi 2MB. Gunakan foto yang lebih kecil.');
  }

  const ext = compressed.name.split('.').pop()?.toLowerCase() || 'jpg';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = folder ? `${folder}/${uniqueName}` : uniqueName;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, compressed, {
      cacheControl: '3600',
      upsert: false,
      contentType: compressed.type,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Menghapus file lama di Supabase Storage berdasarkan public URL-nya.
 * Aman dipanggil meski URL kosong atau berasal dari domain luar (best-effort).
 */
export async function deleteStorageFileByUrl(
  publicUrl?: string | null
): Promise<void> {
  if (!publicUrl || !isSupabaseConfigured) return;

  try {
    const marker = '/storage/v1/object/public/';
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return;

    const rest = publicUrl.slice(idx + marker.length).split('?')[0];
    const slashIdx = rest.indexOf('/');
    if (slashIdx === -1) return;

    const bucket = rest.slice(0, slashIdx) as StorageBucket;
    const filePath = decodeURIComponent(rest.slice(slashIdx + 1));

    if (!ALLOWED_BUCKETS.includes(bucket) || !filePath) return;

    await supabase.storage.from(bucket).remove([filePath]);
  } catch {
    // Abaikan error cleanup agar tidak mengganggu alur utama user
  }
}
