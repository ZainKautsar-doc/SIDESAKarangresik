export interface CompressImageOptions {
  maxWidth?: number;
  maxSizeKB?: number;
  initialQuality?: number;
  mimeType?: 'image/jpeg' | 'image/webp';
}

/**
 * Mengompres gambar di sisi klien menggunakan HTML5 Canvas sebelum diunggah ke Supabase Storage.
 * Default: lebar maksimal 1200px dan target ukuran file < 400KB.
 */
export async function compressImage(
  file: File,
  options: CompressImageOptions = {}
): Promise<File> {
  const {
    maxWidth = 1200,
    maxSizeKB = 400,
    initialQuality = 0.85,
    mimeType = 'image/jpeg',
  } = options;

  const maxBytes = maxSizeKB * 1024;

  // Jika bukan gambar (misal SVG), kembalikan apa adanya
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return file;
  }

  const image = await loadImageFromFile(file);
  const scale = image.width > maxWidth ? maxWidth / image.width : 1;
  const targetWidth = Math.round(image.width * scale);
  const targetHeight = Math.round(image.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return file;
  }

  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  let quality = initialQuality;
  let blob = await canvasToBlob(canvas, mimeType, quality);

  // Turunkan kualitas secara bertahap bila ukuran masih di atas target
  while (blob && blob.size > maxBytes && quality > 0.3) {
    quality = Number((quality - 0.1).toFixed(2));
    blob = await canvasToBlob(canvas, mimeType, quality);
  }

  if (!blob) {
    return file;
  }

  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';
  const baseName = file.name.replace(/\.[^.]+$/, '');
  return new File([blob], `${baseName}.${ext}`, {
    type: mimeType,
    lastModified: Date.now(),
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}
