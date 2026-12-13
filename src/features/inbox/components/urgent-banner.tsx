import { PhoneCall } from 'lucide-react';

import type { Urgency } from '../use-cases/detect-urgency';

/**
 * Guidance for the front desk, never sent to the patient. Molly flags; a clinician decides,
 * and nobody gives clinical advice by message.
 */
export function UrgentBanner({ urgency }: { urgency: Urgency }) {
  const emergency = urgency.level === 'emergency';
  return (
    <aside
      role="note"
      aria-label="Possible dental emergency"
      className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft p-4 text-sm"
    >
      <PhoneCall className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="flex flex-col gap-1.5">
        <p className="font-semibold text-destructive">
          {emergency
            ? 'Possible emergency: call them now'
            : 'Possibly urgent: call them back today'}
        </p>
        <p>
          Mentions {urgency.signs.join(', ')}. Ask a clinician to triage before offering a time.
        </p>
        {emergency ? (
          <p>
            If they describe trouble breathing or swallowing, or swelling reaching the eye or neck,
            tell them to call 999 or go to A&amp;E straight away.
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          Flagged by keywords, so check every message yourself. Molly never gives clinical advice.
        </p>
      </div>
    </aside>
  );
}
