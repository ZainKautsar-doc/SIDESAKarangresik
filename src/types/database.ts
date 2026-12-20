export type UmkmKategori = 'Kuliner' | 'Kelontong' | 'Jasa' | 'Kerajinan';

export type FasumKategori =
  | 'Pemerintahan'
  | 'Pendidikan'
  | 'Kesehatan'
  | 'Ibadah'
  | 'Olahraga';

export interface Berita {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  konten: string;
  gambar_url: string | null;
  galeri_urls?: string[] | null;
  is_published: boolean;
  created_at: string;
}

export interface Umkm {
  id: string;
  nama_usaha: string;
  pemilik: string | null;
  kategori: UmkmKategori | string;
  deskripsi: string | null;
  daftar_produk: string | null;
  kisaran_harga: string | null;
  jam_buka: string | null;
  no_wa: string;
  dusun: string | null;
  lat: number | null;
  lng: number | null;
  foto_url: string | null;
  created_at: string;
}

export interface Fasum {
  id: string;
  nama: string;
  kategori: FasumKategori | string;
  dusun: string | null;
  alamat: string | null;
  lat: number;
  lng: number;
  created_at: string;
}

export interface LayananSurat {
  id: string;
  nama_surat: string;
  deskripsi: string | null;
  persyaratan: string[];
  alur: string | null;
  estimasi_waktu: string;
  created_at: string;
}

export interface PerangkatDesa {
  id: string;
  nama: string;
  jabatan: string;
  urutan: number;
  foto_url: string | null;
  created_at: string;
}

export type InfoDesaKey = 'identitas' | 'profil' | 'demografi' | 'apbdes';

export interface InfoIdentitas {
  nama_desa: string;
  kecamatan: string;
  kabupaten: string;
  alamat: string;
  email: string;
  telepon: string;
  jam_kerja: string;
  logo_url: string;
  hero_urls?: string[];
}

export interface InfoProfil {
  sejarah: string;
  visi: string;
  misi: string[];
  luas_wilayah: string;
  batas_utara: string;
  batas_selatan: string;
  batas_timur: string;
  batas_barat: string;
}

export interface DusunDemografi {
  nama: string;
  jumlah: number;
}

export interface InfoDemografi {
  tahun: string;
  total_penduduk: number;
  total_kk: number;
  laki_laki: number;
  perempuan: number;
  dusun: DusunDemografi[];
}

export interface ApbdesPendapatanItem {
  sumber: string;
  jumlah: number;
}

export interface ApbdesBelanjaItem {
  bidang: string;
  uraian: string;
  anggaran: number;
  realisasi: number;
}

export interface InfoApbdes {
  tahun: string;
  pendapatan: number;
  belanja: number;
  pembiayaan: number;
  infografis_url: string;
  rincian_pendapatan?: ApbdesPendapatanItem[];
  rincian_belanja?: ApbdesBelanjaItem[];
}

export interface InfoDesaMap {
  identitas: InfoIdentitas;
  profil: InfoProfil;
  demografi: InfoDemografi;
  apbdes: InfoApbdes;
}

export interface InfoDesaRow<K extends InfoDesaKey = InfoDesaKey> {
  key: K;
  konten: InfoDesaMap[K];
  updated_at: string;
}

export type AgendaKategori =
  | 'Pemerintahan'
  | 'Kesehatan'
  | 'Kegiatan'
  | 'Sosial'
  | 'Bantuan';

export interface Agenda {
  id: string;
  judul: string;
  kategori: AgendaKategori | string;
  tanggal: string;
  waktu: string | null;
  lokasi: string | null;
  deskripsi: string | null;
  created_at: string;
}

export type GaleriKategori = 'Kegiatan' | 'Potensi Desa' | 'Pembangunan' | 'UMKM';

export interface GaleriItem {
  id: string;
  judul: string;
  kategori: GaleriKategori | string;
  keterangan: string | null;
  foto_url: string;
  tanggal: string | null;
  created_at: string;
}

export type KontakKategori = 'Darurat' | 'Kesehatan' | 'Keamanan' | 'Pelayanan';

export interface KontakPenting {
  id: string;
  nama: string;
  jabatan_instansi: string;
  kategori: KontakKategori | string;
  no_telp: string | null;
  no_wa: string | null;
  keterangan: string | null;
  urutan: number;
  created_at: string;
}
