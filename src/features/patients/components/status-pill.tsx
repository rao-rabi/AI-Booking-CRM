import { Badge } from '@/shared/components/ui/badge';

import type { PatientStatus } from '../data/patient-status';

const PILLS: Record<
  PatientStatus,
  { label: string; variant: 'success' | 'danger' | 'warning' | 'muted' | 'outline' }
> = {
  archived: { label: 'Archived', variant: 'muted' },
  booked: { label: 'Booked in', variant: 'success' },
  missed: { label: 'Missed', variant: 'danger' },
  recall: { label: 'Due for recall', variant: 'warning' },
  new: { label: 'New', variant: 'muted' },
  current: { label: 'Up to date', variant: 'outline' },
};

export function StatusPill({ status }: { status: PatientStatus }) {
  const { label, variant } = PILLS[status];
  return (
    <Badge variant={variant} className="gap-1.5">
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </Badge>
  );
}
