import { cn } from 'cn';

import type { PatientType } from '../data/patient-repo';
import { PATIENT_TYPE_LABELS } from './patient-type-badge';

const SHADES: Record<PatientType, string> = {
  nhs: 'bg-primary',
  private: 'bg-primary/55',
  plan: 'bg-primary/25',
};

const ORDER: PatientType[] = ['nhs', 'private', 'plan'];

/** NHS, private and plan patients as one segmented bar, with counts so colour isn't the only cue. */
export function TypeMix({ types }: { types: Record<PatientType, number> }) {
  const total = ORDER.reduce((sum, type) => sum + types[type], 0);
  if (total === 0) return null;
  return (
    <span className="mt-2 flex flex-col gap-2">
      <span className="flex h-2 origin-left animate-grow gap-0.5 overflow-hidden rounded-full">
        {ORDER.filter((type) => types[type] > 0).map((type) => (
          <span
            key={type}
            className={cn('h-full rounded-full', SHADES[type])}
            style={{ flexGrow: types[type] }}
          />
        ))}
      </span>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {ORDER.map((type) => (
          <span key={type} className="flex items-center gap-1.5">
            <span className={cn('size-2 rounded-full', SHADES[type])} aria-hidden="true" />
            {PATIENT_TYPE_LABELS[type]}
            <span className="font-medium text-foreground tabular-nums">{types[type]}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
