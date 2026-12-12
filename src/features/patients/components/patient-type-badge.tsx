import { Badge } from '@/shared/components/ui/badge';

import type { PatientType } from '../data/patient-repo';

const LABELS: Record<PatientType, string> = { nhs: 'NHS', private: 'Private', plan: 'Plan' };

export function PatientTypeBadge({ type }: { type: PatientType }) {
  return <Badge variant={type === 'nhs' ? 'secondary' : 'outline'}>{LABELS[type]}</Badge>;
}

export const PATIENT_TYPE_LABELS = LABELS;
