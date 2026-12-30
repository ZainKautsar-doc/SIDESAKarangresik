import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, Printer, QrCode } from 'lucide-react';
import { useToast } from '../common/ToastContext';

const PRESETS = [
  {
    label: 'Beranda Website Desa',
    path: '/',
    subtitle: 'Scan untuk akses Portal Resmi Desa Karangresik',
  },
  {
    label: 'Direktori UMKM',
    path: '/umkm',
    subtitle: 'Scan untuk lihat katalog & pesan produk UMKM warga',
  },
  {
    label: 'Layanan Surat',
    path: '/layanan',
    subtitle: 'Scan untuk cek syarat & alur pengurusan surat desa',
  },
  {
    label: 'Peta Administrasi Desa',
    path: '/peta',
    subtitle: 'Scan untuk melihat & mengunduh Peta Administrasi Desa Karangresik',
  },
];

export function QrCodePosterCard() {
  const { showToast } = useToast();
  const [baseUrl, setBaseUrl] = useState(() =>
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://desakarangresik.web.id'
  );
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const activePreset = PRESETS[selectedPresetIdx];
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const fullUrl = `${cleanBase}${activePreset.path === '/' ? '' : activePreset.path}`;

  useEffect(() => {
    let active = true;
    if (!fullUrl) return;

    QRCode.toDataURL(fullUrl, {
      width: 600,
      margin: 2,
      color: {
        dark: '#0F2744',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [fullUrl]);

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      showToast('Tautan berhasil disalin.', 'success');
    } catch {
      showToast('Gagal menyalin tautan.', 'error');
    }
  }

  function handleDownloadQrOnly() {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-${activePreset.label.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.click();
    showToast('QR Code PNG berhasil diunduh.', 'success');
  }

  async function handleDownloadPoster() {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Latar kertas bersih
    ctx.fillStyle = '#F8F9FB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header Biru Nusantara (Deep Navy)
    ctx.fillStyle = '#0F2744';
    ctx.fillRect(0, 0, canvas.width, 240);

    // Aksen garis Emas/Ochre
    ctx.fillStyle = '#C2842D';
    ctx.fillRect(0, 240, canvas.width, 10);

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText('SIDESA KARANGRESIK', canvas.width / 2, 115);

    ctx.fillStyle = '#DCE8F7';
    ctx.font = '500 24px sans-serif';
    ctx.fillText(
      'Portal Resmi Pemerintah Desa Karangresik',
      canvas.width / 2,
      168
    );

    ctx.fillStyle = '#181C19';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText(activePreset.label, canvas.width / 2, 335);

    ctx.fillStyle = '#575E59';
    ctx.font = '22px sans-serif';
    ctx.fillText(activePreset.subtitle, canvas.width / 2, 380);

    // Kartu putih bingkai QR
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(190, 420, 520, 520);
    ctx.strokeStyle = '#E4DFD3';
    ctx.lineWidth = 3;
    ctx.strokeRect(190, 420, 520, 520);

    const qrImg = new Image();
    qrImg.src = qrDataUrl;
    await new Promise<void>((resolve) => {
      qrImg.onload = () => resolve();
      qrImg.onerror = () => resolve();
    });
    ctx.drawImage(qrImg, 210, 440, 480, 480);

    ctx.fillStyle = '#1D4E89';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(fullUrl, canvas.width / 2, 1020);

    ctx.fillStyle = '#575E59';
    ctx.font = '20px sans-serif';
    ctx.fillText(
      'Arahkan kamera HP Anda ke QR Code di atas untuk membuka portal',
      canvas.width / 2,
      1085
    );

    const posterUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = posterUrl;
    link.download = `poster-qr-${activePreset.label.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.click();
    showToast('Poster QR siap cetak berhasil diunduh.', 'success');
  }

  return (
    <div className="rounded-2xl border border-paper-line bg-white p-4 sm:p-6">
      <div className="flex items-center gap-2 text-forest-700">
        <QrCode className="h-5 w-5 shrink-0" />
        <h2 className="font-serif text-base font-semibold text-ink sm:text-lg">
          QR Code Portal Desa (Siap Cetak)
        </h2>
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        Unduh QR Code atau poster siap tempel untuk Kantor Desa, balai dusun, atau
        lapak UMKM warga.
      </p>

      <div className="mt-5 grid gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-7">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-muted">
              Domain Website (otomatis terisi, bisa diganti domain Vercel/custom)
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://desakarangresik.web.id"
              className="w-full rounded-xl border border-paper-line bg-paper/40 px-3 py-2 text-sm text-ink focus:border-forest-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-muted">
              Pilih Halaman Tujuan
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PRESETS.map((preset, idx) => (
                <button
                  key={preset.path}
                  type="button"
                  onClick={() => setSelectedPresetIdx(idx)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors sm:py-2 ${
                    selectedPresetIdx === idx
                      ? 'border-forest-700 bg-forest-50 text-forest-900'
                      : 'border-paper-line bg-white text-ink-muted hover:bg-paper'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-paper-line bg-paper/50 px-3 py-2 text-xs text-ink-muted">
            <span className="min-w-0 truncate font-mono">{fullUrl}</span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-forest-700 ring-1 ring-paper-line hover:bg-forest-50"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={!qrDataUrl}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 sm:py-2"
            >
              <Printer className="h-4 w-4" />
              Unduh Poster Siap Cetak
            </button>
            <button
              type="button"
              onClick={handleDownloadQrOnly}
              disabled={!qrDataUrl}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-paper-line bg-paper px-4 py-2.5 text-xs font-semibold text-ink hover:bg-paper-warm disabled:opacity-60 sm:py-2"
            >
              <Download className="h-4 w-4 text-forest-700" />
              Unduh QR Saja (PNG)
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-paper-line bg-paper/60 p-5 md:col-span-5">
          {qrDataUrl ? (
            <>
              <img
                src={qrDataUrl}
                alt={`QR Code ${activePreset.label}`}
                className="h-44 w-44 rounded-xl border border-paper-line bg-white p-2"
              />
              <p className="mt-3 text-center font-serif text-sm font-semibold text-ink">
                {activePreset.label}
              </p>
              <p className="mt-0.5 text-center text-xs text-ink-subtle">
                {activePreset.subtitle}
              </p>
            </>
          ) : (
            <p className="text-xs text-ink-subtle">Membuat QR Code...</p>
          )}
        </div>
      </div>
    </div>
  );
}
