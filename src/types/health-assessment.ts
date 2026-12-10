export type Category = 'umum' | 'balita' | 'ibu_hamil' | 'pasca_operasi';

export interface HealthFormData {
  gender: string;
  category: Category | '';
  age: number | '';
  activityFactor?: number;
  stressFactor?: number;
  allergies?: string;
  dietaryRestrictions?: string;

  weight: number | '';
  height: number | '';
  lila?: number | '';

  kalori?: number | '';
  gestasi?: number | '';
  operasi?: string;
  larangan?: string[];
}

export interface StepProps {
  formData: HealthFormData;
  setFormData: (data: HealthFormData) => void;
  nextStep?: () => void;
  prevStep?: () => void;
  userId?: string;
}
