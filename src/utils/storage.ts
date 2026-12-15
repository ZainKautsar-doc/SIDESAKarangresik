import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { compressImage } from './compressImage';

export type StorageBucket = 'umkm' | 'berita' | 'desa';

/**
 * Mengompres gambar di sisi klien (target <= 400KB, max lebar 1200px)
 * lalu mengunggahnya ke Supabase Storage bucket yang ditentukan.
 * Mengembalikan URL publik gambar hasil unggahan.
 */
export async function uploadCompressedImage(
  file: File,
  bucket: StorageBucket,
  folder = ''
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase belum dikonfigurasi. Tidak dapat mengunggah gambar.'
    );
  }

  const compressed = await compressImage(file, {
    maxWidth: 1200,
    maxSizeKB: 400,
    initialQuality: 0.85,
    mimeType: 'image/jpeg',
  });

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
