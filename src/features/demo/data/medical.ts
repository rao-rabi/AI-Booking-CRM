import { normaliseNhsNumber } from '@/features/patients';

import { CUSTOMERS } from './practice';

/** A valid NHS number for a demo patient: the base digits plus the check digit that fits. */
function nhsNumber(i: number): string | null {
  const base = String(943_476_100 + i * 37);
  for (let digit = 0; digit <= 9; digit++) {
    const valid = normaliseNhsNumber(`${base}${digit}`);
    if (valid) return valid;
  }
  return null;
}

// Most UK practices are mixed: two in three of these patients are NHS.
export const PATIENT_DETAILS = CUSTOMERS.map((patient, i) => {
  const patientType = i % 3 === 2 ? (i % 2 ? 'plan' : 'private') : 'nhs';
  return {
    id: patient.id,
    patientType: patientType as 'nhs' | 'private' | 'plan',
    nhsNumber: patientType === 'nhs' ? nhsNumber(i) : null,
    dateOfBirth: `${1950 + ((i * 7) % 60)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
  };
});

const patient = (i: number) => CUSTOMERS[i]!.id;

export const MEDICAL_PROFILES = [
  {
    customerId: patient(0),
    conditions: 'Type 2 diabetes, well controlled',
    medications: 'Metformin 500 mg twice daily',
    notes: '',
  },
  {
    customerId: patient(2),
    conditions: 'Atrial fibrillation',
    medications: 'Warfarin 5 mg daily',
    notes: 'Check INR before extractions.',
  },
  {
    customerId: patient(4),
    conditions: 'Asthma',
    medications: 'Salbutamol inhaler as needed',
    notes: 'Bring inhaler to appointments.',
  },
  {
    customerId: patient(7),
    conditions: 'Pregnant (second trimester)',
    medications: 'Folic acid',
    notes: 'Avoid routine X-rays.',
  },
  {
    customerId: patient(11),
    conditions: 'High blood pressure',
    medications: 'Amlodipine 5 mg daily',
    notes: '',
  },
];

export const ALLERGIES = [
  {
    customerId: patient(0),
    substance: 'Penicillin',
    reaction: 'Rash and swelling',
    severity: 'severe' as const,
  },
  {
    customerId: patient(2),
    substance: 'Latex',
    reaction: 'Skin irritation',
    severity: 'moderate' as const,
  },
  {
    customerId: patient(4),
    substance: 'Aspirin',
    reaction: 'Wheezing',
    severity: 'severe' as const,
  },
  {
    customerId: patient(9),
    substance: 'Chlorhexidine',
    reaction: 'Itching',
    severity: 'mild' as const,
  },
];

export const CHART_ENTRIES = [
  { customerId: patient(0), tooth: 16, condition: 'filled' as const, note: 'MO composite' },
  { customerId: patient(0), tooth: 36, condition: 'crown' as const, note: '' },
  { customerId: patient(0), tooth: 47, condition: 'caries' as const, note: 'Distal, monitor' },
  { customerId: patient(0), tooth: 18, condition: 'missing' as const, note: '' },
  { customerId: patient(2), tooth: 26, condition: 'root_canal' as const, note: '' },
  { customerId: patient(2), tooth: 11, condition: 'extract' as const, note: 'Fractured root' },
];

export const TREATMENTS = [
  {
    customerId: patient(0),
    treatedOn: '2026-10-14',
    description: 'UR6 MO composite filling under local anaesthetic.',
  },
  { customerId: patient(0), treatedOn: '2026-06-02', description: 'LL6 porcelain crown fitted.' },
  {
    customerId: patient(2),
    treatedOn: '2026-11-03',
    description: 'UL6 root canal treatment completed. Review in 6 months.',
  },
];
