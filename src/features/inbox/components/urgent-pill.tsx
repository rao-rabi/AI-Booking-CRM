import { Siren } from 'lucide-react';

import type { Urgency } from '../use-cases/detect-urgency';

/** Marks a message that may need a clinician quickly. The word carries it, not only the colour. */
export function UrgentPill({ urgency }: { urgency: Urgency }) {
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-destructive-soft px-2 py-0.5 text-xs font-semibold text-destructive">
      <Siren className="size-3.5" aria-hidden="true" />
      {urgency.level === 'emergency' ? 'Emergency signs' : 'Urgent'}
    </span>
  );
}
