'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  anthropometryErrors,
  getHealthLimits,
} from '@/lib/health-assessment-limits';
import { HealthFormData } from '@/types/health-assessment';
import { useState } from 'react';

type Props = {
  nextStep: () => void;
  prevStep: () => void;
  formData: HealthFormData;
  setFormData: React.Dispatch<React.SetStateAction<HealthFormData>>;
};

type Field = 'weight' | 'height' | 'lila';

export default function Step2({
  nextStep,
  prevStep,
  formData,
  setFormData,
}: Props) {
  const limits = getHealthLimits(formData.category, Number(formData.age));
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const handleNext = () => {
    const found = anthropometryErrors(formData);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    nextStep();
  };

  const handleChange = (field: Field, value: string) => {
    setFormData({ ...formData, [field]: value === '' ? '' : Number(value) });
    // Pesan error field ini hilang begitu user memperbaikinya
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Hubungkan input ke pesan error-nya untuk screen reader
  const a11y = (field: Field) => ({
    id: field,
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  });

  const errorText = (field: Field) =>
    errors[field] && (
      <p id={`${field}-error`} className="mt-1 text-sm text-red-600">
        {errors[field]}
      </p>
    );

  return (
    <div className="w-full max-w-xl bg-white rounded-xl p-6 shadow">
      <h2 className="text-xl font-semibold mb-2">Antropometri</h2>

      <div className="space-y-4">
        {/* WEIGHT */}
        <div>
          <label htmlFor="weight" className="block mb-1 font-medium">
            Body Weight (Kg)
          </label>

          <Input
            {...a11y('weight')}
            type="number"
            min={limits.weight.min}
            max={limits.weight.max}
            step={0.1}
            value={formData.weight}
            onChange={(e) => handleChange('weight', e.target.value)}
          />
          {errorText('weight')}
        </div>

        {/* HEIGHT */}
        <div>
          <label htmlFor="height" className="block mb-1 font-medium">
            Body Height (cm)
          </label>

          <Input
            {...a11y('height')}
            type="number"
            min={limits.height.min}
            max={limits.height.max}
            step={0.1}
            value={formData.height}
            onChange={(e) => handleChange('height', e.target.value)}
          />
          {errorText('height')}
        </div>

        {/* LILA: khusus balita */}
        {formData.category === 'balita' && (
          <div>
            <label htmlFor="lila" className="block mb-1 font-medium">
              Lingkar Lengan Atas / LILA (cm){' '}
              <span className="font-normal text-gray-500">(opsional)</span>
            </label>

            <Input
              {...a11y('lila')}
              type="number"
              step={0.1}
              value={formData.lila ?? ''}
              onChange={(e) => handleChange('lila', e.target.value)}
            />
            {errorText('lila')}
          </div>
        )}
      </div>

      {/* BUTTON */}
      <div className="flex items-center justify-between mt-6">
        <Button variant="outline" onClick={prevStep}>
          ←
        </Button>

        <Button className="max-w-md w-full" onClick={handleNext}>
          Continue →
        </Button>
      </div>
    </div>
  );
}
