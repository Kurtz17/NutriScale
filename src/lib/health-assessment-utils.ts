import { JenisKelamin, KategoriKondisi } from '@/app/generated/prisma/client';
import { HealthFormData } from '@/types/health-assessment';

export function mapGender(gender: string): JenisKelamin {
  return gender === 'female' ? JenisKelamin.PEREMPUAN : JenisKelamin.LAKI_LAKI;
}

export function mapCategory(category: string): KategoriKondisi {
  switch (category) {
    case 'balita':
      return KategoriKondisi.ANAK_BALITA;
    case 'ibu_hamil':
      return KategoriKondisi.IBU_HAMIL;
    case 'pasca_operasi':
      return KategoriKondisi.PASCA_OPERASI;
    default:
      return KategoriKondisi.UMUM;
  }
}

export function formatPantanganMedis(formData: HealthFormData): string | null {
  return formData.category === 'pasca_operasi' &&
    Array.isArray(formData.larangan) &&
    formData.larangan.length > 0
    ? formData.larangan.join(', ')
    : null;
}

/**
 * Teks bebas dari form: dirapikan; kosong atau tanpa huruf sama sekali ('-', '--', '???') -> null,
 * artinya tidak ada alergi/pantangan (dipakai untuk kolom alergi & pantangan).
 */
export function formatTeksOpsional(value?: string | null): string | null {
  const teks = (value ?? '').replace(/\s+/g, ' ').trim();
  return /\p{L}/u.test(teks) ? teks : null;
}

/** Pantangan untuk AI engine: pantangan tipe makanan user + larangan dokter (pasca operasi). */
export function gabungPantanganAI(
  pantangan: string | null,
  pantanganMedis: string | null,
): string {
  return [pantangan, pantanganMedis].filter(Boolean).join(', ');
}

/**
 * Hasil parser alergi/pantangan (Groq) dari respons AI engine: `data._meta.parser_alergi.hasil_untuk_disimpan`.
 * Disimpan di kolom parser_alergi lalu dikirim balik sebagai `parserAlergiTersimpan`, sehingga AI engine
 * tidak memanggil Groq lagi selama teks alergi/pantangan tidak berubah. Bentuk tidak valid -> null.
 */
export function ambilHasilParserAlergi(
  aiData: unknown,
): Record<string, unknown> | null {
  const hasil = (
    aiData as
      | { _meta?: { parser_alergi?: { hasil_untuk_disimpan?: unknown } } }
      | null
      | undefined
  )?._meta?.parser_alergi?.hasil_untuk_disimpan;
  return hasil && typeof hasil === 'object' && !Array.isArray(hasil)
    ? (hasil as Record<string, unknown>)
    : null;
}

export function formatUsiaKehamilan(formData: HealthFormData): number | null {
  return formData.category === 'ibu_hamil' && formData.gestasi !== ''
    ? Number(formData.gestasi)
    : null;
}

/**
 * Petakan nama operasi dari dropdown form Step 3 ke enum `jenisOperasi` yang diterima AI Engine:
 * `saluran_cerna | ortopedi | caesar | umum`.
 */
export function mapJenisOperasi(
  category: string,
  operasi?: string | null,
): 'saluran_cerna' | 'ortopedi' | 'caesar' | 'umum' | undefined {
  if (category !== 'pasca_operasi' || !operasi) return undefined;
  const teks = operasi.toLowerCase();
  if (teks.includes('caesar') || teks.includes('(sc)')) return 'caesar';
  if (
    teks.includes('lambung') ||
    teks.includes('usus') ||
    teks.includes('kolon') ||
    teks.includes('wasir') ||
    teks.includes('empedu') ||
    teks.includes('hati') ||
    teks.includes('liver') ||
    teks.includes('pankreas') ||
    teks.includes('hernia') ||
    teks.includes('cerna')
  ) {
    return 'saluran_cerna';
  }
  if (
    teks.includes('tulang') ||
    teks.includes('fraktur') ||
    teks.includes('sendi') ||
    teks.includes('lutut') ||
    teks.includes('pinggul') ||
    teks.includes('ortopedi')
  ) {
    return 'ortopedi';
  }
  return 'umum';
}

/** Format tanggal YYYY-MM-DD (zona waktu Asia/Jakarta agar konsisten untuk benih harian). */
export function formatTanggalHariIni(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

const SESSION_KEYS = [
  'rekomendasi_pagi',
  'rekomendasi_snack_pagi',
  'rekomendasi_siang',
  'rekomendasi_snack_sore',
  'rekomendasi_malam',
] as const;

/**
 * Ekstrak daftar unik `nama_makanan` dari riwayat meal plan hari-hari sebelumnya
 * (maks. 200 item sesuai batas kontrak AI Engine `riwayatMakanan`).
 */
export function ekstrakRiwayatMakanan(
  riwayatList:
    | Array<{
        createdAt?: Date | string | null;
        mealPlan?: { detailRencanaMakan?: unknown } | null;
      }>
    | null
    | undefined,
  tanggalHariIni?: string,
): string[] {
  if (!Array.isArray(riwayatList) || riwayatList.length === 0) return [];

  const seen = new Set<string>();
  const hasil: string[] = [];

  for (const row of riwayatList) {
    if (tanggalHariIni && row.createdAt) {
      const tglRow = formatTanggalHariIni(new Date(row.createdAt));
      if (tglRow >= tanggalHariIni) continue;
    }

    const detail = row.mealPlan?.detailRencanaMakan;
    if (!detail || typeof detail !== 'object') continue;
    const record = detail as Record<string, unknown>;

    for (const key of SESSION_KEYS) {
      const items = record[key];
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        const nama =
          item &&
          typeof item === 'object' &&
          typeof (item as { nama_makanan?: unknown }).nama_makanan === 'string'
            ? (item as { nama_makanan: string }).nama_makanan.trim()
            : '';
        if (nama && !seen.has(nama)) {
          seen.add(nama);
          hasil.push(nama);
          if (hasil.length >= 200) return hasil;
        }
      }
    }
  }

  return hasil;
}
