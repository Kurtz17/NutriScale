'use client';

import { saveHealthAssessment } from '@/actions/health-assessment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HealthFormData, StepProps } from '@/types/health-assessment';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

export default function Balita({
  formData,
  setFormData,
  prevStep,
  userId,
}: StepProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [tidakTahu, setTidakTahu] = useState(false);
  // Kunci langsung (tanpa tunggu render) supaya klik dobel tidak kirim 2x
  const submitting = useRef(false);
  const handleSubmit = async () => {
    if (submitting.current) return;

    if (!tidakTahu) {
      if (formData.kalori === '') {
        toast.error('Target kalori wajib diisi!');
        return;
      }

      const kalori = Number(formData.kalori);

      if (kalori < 300 || kalori > 3000) {
        toast.error('Kalori balita harus antara 300 - 3000 kkal');
        return;
      }
    }

    submitting.current = true;
    setLoading(true);
    const dataToSave: HealthFormData = {
      ...formData,
      kalori: tidakTahu ? '' : formData.kalori,
    };
    try {
      const res = await saveHealthAssessment(dataToSave, userId || '');
      if (res.success) {
        toast.success('Data berhasil disimpan!');
        router.push('/health-dashboard');
        return; // tetap terkunci sampai pindah halaman
      }
      toast.error(res.error || 'Terjadi kesalahan sistem.');
    } catch {
      // Server action gagal terhubung (mis. offline): tanpa ini tombol macet di "Saving..."
      toast.error('Gagal terhubung ke server. Coba lagi.');
    }
    // Hanya saat gagal: buka kunci supaya user bisa coba lagi
    submitting.current = false;
    setLoading(false);
  };

  return (
    <div className="w-full max-w-xl bg-white rounded-xl p-6 shadow">
      <h2 className="text-xl font-semibold mb-2">More Information (Balita)</h2>

      <div className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Target Calory (Kkal)</label>

          <Input
            type="number"
            disabled={tidakTahu}
            value={formData.kalori || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                kalori: e.target.value === '' ? '' : Number(e.target.value),
              })
            }
          />

          <label className="flex items-center gap-2 mt-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-gray-300"
              checked={tidakTahu}
              onChange={(e) => {
                setTidakTahu(e.target.checked);
                if (e.target.checked) {
                  setFormData({ ...formData, kalori: '' });
                }
              }}
            />
            dikosongkan bila tidak tahu
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <Button variant="outline" onClick={prevStep}>
          ←
        </Button>

        <Button
          className="max-w-md w-full"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </div>
  );
}
