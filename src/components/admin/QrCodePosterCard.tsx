import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, Printer, QrCode } from 'lucide-react';
import { useToast } from '../common/ToastContext';

const PRESETS = [
  { label: 'Beranda Website Desa', path: '/', subtitle: 'Scan untuk akses Portal Resmi Desa Karangresik' },
  { label: 'Direktori UMKM', path: '/umkm', subtitle: 'Scan untuk lihat katalog & pesan produk UMKM warga' },
  { label: 'Layanan Surat', path: '/layanan', subtitle: 'Scan untuk cek syarat & alur pengurusan surat desa' },
  { label: 'Peta Interaktif', path: '/peta', subtitle: 'Scan untuk buka peta fasilitas umum & UMKM desa' },
];

export function QrCodePosterCard() {
  const { showToast } = useToast();
  const [baseUrl, setBaseUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://sidesa-karangresik.vercel.app'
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
        dark: '#064E3B',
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

    // Latar belakang putih
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header Emerald
    ctx.fillStyle = '#047857';
    ctx.fillRect(0, 0, canvas.width, 240);

    // Aksen garis Amber
    ctx.fillStyle = '#D97706';
    ctx.fillRect(0, 240, canvas.width, 14);

    // Teks Header
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('SIDESA KARANGRESIK', canvas.width / 2, 115);

    ctx.fillStyle = '#D1FAE5';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('Sistem Informasi Digital Desa Karangresik', canvas.width / 2, 168);

    // Judul Preset
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(activePreset.label.toUpperCase(), canvas.width / 2, 335);

    ctx.fillStyle = '#475569';
    ctx.font = '24px sans-serif';
    ctx.fillText(activePreset.subtitle, canvas.width / 2, 380);

    // Bingkai QR
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 4;
    ctx.strokeRect(190, 420, 520, 520);

    // Gambar QR
    const qrImg = new Image();
    qrImg.src = qrDataUrl;
    await new Promise<void>((resolve) => {
      qrImg.onload = () => resolve();
      qrImg.onerror = () => resolve();
    });
    ctx.drawImage(qrImg, 210, 440, 480, 480);

    // URL Footer
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(fullUrl, canvas.width / 2, 1020);

    ctx.fillStyle = '#64748B';
    ctx.font = '22px sans-serif';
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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 text-emerald-700">
        <QrCode className="h-5 w-5" />
        <h2 className="text-base font-bold text-slate-900">
          QR Code Portal Desa (Siap Cetak)
        </h2>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Unduh QR Code atau poster siap tempel untuk Kantor Desa, balai dusun, atau
        lapak UMKM warga.
      </p>

      <div className="mt-5 grid gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-7">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Domain Website (otomatis terisi, bisa diganti domain Vercel/custom)
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://sidesa-karangresik.vercel.app"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Pilih Halaman Tujuan
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((preset, idx) => (
                <button
                  key={preset.path}
                  type="button"
                  onClick={() => setSelectedPresetIdx(idx)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    selectedPresetIdx === idx
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="truncate font-mono">{fullUrl}</span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-emerald-700 shadow-sm ring-1 ring-slate-200 hover:bg-emerald-50"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Printer className="h-4 w-4" />
              Unduh Poster Siap Cetak
            </button>
            <button
              type="button"
              onClick={handleDownloadQrOnly}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <Download className="h-4 w-4 text-emerald-700" />
              Unduh QR Saja (PNG)
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 md:col-span-5">
          {qrDataUrl ? (
            <>
              <img
                src={qrDataUrl}
                alt={`QR Code ${activePreset.label}`}
                className="h-44 w-44 rounded-xl bg-white p-2 shadow-sm"
              />
              <p className="mt-3 text-center text-xs font-bold text-slate-800">
                {activePreset.label}
              </p>
              <p className="mt-0.5 text-center text-[11px] text-slate-500">
                {activePreset.subtitle}
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-400">Membuat QR Code...</p>
          )}
        </div>
      </div>
    </div>
  );
}
