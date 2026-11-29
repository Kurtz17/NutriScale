import {
  ambilHasilParserAlergi,
  ekstrakRiwayatMakanan,
  formatPantanganMedis,
  formatTanggalHariIni,
  formatTeksOpsional,
  formatUsiaKehamilan,
  gabungPantanganAI,
  mapCategory,
  mapGender,
  mapJenisOperasi,
} from '@/lib/health-assessment-utils';
import { describe, expect, it } from 'vitest';

describe('health assessment utils', () => {
  it('should read the allergy parser result to store from the AI response', () => {
    const hasil = { versi: 'parser-llm-v1', entri: { 'alergi ayam': {} } };
    expect(
      ambilHasilParserAlergi({
        _meta: { parser_alergi: { hasil_untuk_disimpan: hasil } },
      }),
    ).toEqual(hasil);
    expect(
      ambilHasilParserAlergi({
        _meta: { parser_alergi: { hasil_untuk_disimpan: null } },
      }),
    ).toBeNull();
    expect(ambilHasilParserAlergi({ _meta: {} })).toBeNull();
    expect(ambilHasilParserAlergi(undefined)).toBeNull();
    expect(
      ambilHasilParserAlergi({
        _meta: { parser_alergi: { hasil_untuk_disimpan: ['x'] } },
      }),
    ).toBeNull();
  });

  it('should tidy optional allergy / restriction text and turn empty into null', () => {
    expect(formatTeksOpsional('  Udang,   Kacang  ')).toBe('Udang, Kacang');
    expect(formatTeksOpsional('   ')).toBeNull();
    expect(formatTeksOpsional(undefined)).toBeNull();
    expect(formatTeksOpsional(null)).toBeNull();
    expect(formatTeksOpsional(' - ')).toBeNull();
    expect(formatTeksOpsional('???')).toBeNull();
    expect(formatTeksOpsional('Tidak ada')).toBe('Tidak ada');
  });

  it('should combine user restrictions and doctor restrictions for the AI engine', () => {
    expect(gabungPantanganAI('Pedas', 'Tinggi Gula, MSG')).toBe(
      'Pedas, Tinggi Gula, MSG',
    );
    expect(gabungPantanganAI(null, 'Tinggi Gula')).toBe('Tinggi Gula');
    expect(gabungPantanganAI('Pedas', null)).toBe('Pedas');
    expect(gabungPantanganAI(null, null)).toBe('');
  });

  it('should map UI gender values to Prisma enum values', () => {
    expect(mapGender('female')).toBe('PEREMPUAN');
    expect(mapGender('male')).toBe('LAKI_LAKI');
    expect(mapGender('unknown')).toBe('LAKI_LAKI');
  });

  it('should map UI category values to Prisma enum values', () => {
    expect(mapCategory('balita')).toBe('ANAK_BALITA');
    expect(mapCategory('ibu_hamil')).toBe('IBU_HAMIL');
    expect(mapCategory('pasca_operasi')).toBe('PASCA_OPERASI');
    expect(mapCategory('umum')).toBe('UMUM');
  });

  it('should format medical restrictions only for post-surgery forms', () => {
    expect(
      formatPantanganMedis({
        gender: 'male',
        category: 'pasca_operasi',
        age: 40,
        weight: 70,
        height: 170,
        larangan: ['gula', 'garam'],
      }),
    ).toBe('gula, garam');

    expect(
      formatPantanganMedis({
        gender: 'female',
        category: 'umum',
        age: 25,
        weight: 55,
        height: 160,
        larangan: ['gula'],
      }),
    ).toBeNull();
  });

  it('should format pregnancy age only for pregnancy forms', () => {
    expect(
      formatUsiaKehamilan({
        gender: 'female',
        category: 'ibu_hamil',
        age: 28,
        weight: 60,
        height: 160,
        gestasi: 18,
      }),
    ).toBe(18);

    expect(
      formatUsiaKehamilan({
        gender: 'female',
        category: 'ibu_hamil',
        age: 28,
        weight: 60,
        height: 160,
        gestasi: '',
      }),
    ).toBeNull();
  });

  it('should map operasi dropdown values to AI engine jenisOperasi enum', () => {
    expect(mapJenisOperasi('pasca_operasi', 'Operasi Caesar (SC)')).toBe(
      'caesar',
    );
    expect(
      mapJenisOperasi('pasca_operasi', 'Operasi Lambung (Gastrektomi)'),
    ).toBe('saluran_cerna');
    expect(mapJenisOperasi('pasca_operasi', 'Operasi Tulang / Fraktur')).toBe(
      'ortopedi',
    );
    expect(mapJenisOperasi('pasca_operasi', 'Operasi Mata')).toBe('umum');
    expect(mapJenisOperasi('umum', 'Operasi Caesar (SC)')).toBeUndefined();
  });

  it('should extract unique food history only from previous days (F3)', () => {
    const today = formatTanggalHariIni(new Date('2026-11-29T10:00:00+07:00'));
    expect(today).toBe('2026-11-29');

    const result = ekstrakRiwayatMakanan(
      [
        {
          // Hari yang sama -> diabaikan agar tidak mempenalti menu hari ini
          createdAt: new Date('2026-11-29T08:00:00+07:00'),
          mealPlan: {
            detailRencanaMakan: {
              rekomendasi_pagi: [{ nama_makanan: 'Should Ignore Same Day' }],
            },
          },
        },
        {
          // Kemarin -> diambil & dideduplikasi
          createdAt: new Date('2026-11-28T09:00:00+07:00'),
          mealPlan: {
            detailRencanaMakan: {
              rekomendasi_pagi: [
                { nama_makanan: 'Quinoa' },
                { nama_makanan: 'Lentils' },
              ],
              rekomendasi_snack_pagi: [{ nama_makanan: 'Ajwa Dates' }],
              rekomendasi_malam: [
                { nama_makanan: 'Quinoa' },
                { nama_makanan: 'Fresh Chicken Breast' },
              ],
            },
          },
        },
      ],
      '2026-11-29',
    );

    expect(result).toEqual([
      'Quinoa',
      'Lentils',
      'Ajwa Dates',
      'Fresh Chicken Breast',
    ]);
  });
});
