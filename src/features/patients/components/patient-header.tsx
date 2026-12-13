import { AlertTriangle, Hourglass, Mail, Phone } from 'lucide-react';
import Link from 'next/link';

import type { Allergy } from '../data/medical-repo';
import type { PatientDetails } from '../data/patient-repo';
import { formatUkPhone } from '@/shared/lib/validation/uk-phone';
import { PatientTypeBadge } from './patient-type-badge';
import { StatusPill } from './status-pill';

/** Who the patient is, with allergies called out before anything else. */
export function PatientHeader({
  patient,
  allergies,
}: {
  patient: PatientDetails;
  allergies: Allergy[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold tracking-tight">{patient.name}</h2>
        <PatientTypeBadge type={patient.patientType} />
        {patient.archivedAt ? (
          <StatusPill status="archived" />
        ) : (
          <Link
            href={`/waiting-list?patient=${patient.id}`}
            className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Hourglass className="size-4" aria-hidden="true" /> Add to waiting list
          </Link>
        )}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {patient.phone ? (
          <span className="flex items-center gap-1.5">
            <Phone className="size-4" aria-hidden="true" />
            {formatUkPhone(patient.phone)}
          </span>
        ) : null}
        {patient.email ? (
          <span className="flex items-center gap-1.5">
            <Mail className="size-4" aria-hidden="true" />
            {patient.email}
          </span>
        ) : null}
      </div>
      {allergies.length > 0 ? (
        <p
          role="note"
          className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive-soft px-3 py-2 text-sm"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>
            <span className="font-semibold">Allergies: </span>
            {allergies.map((a) => `${a.substance} (${a.severity})`).join(', ')}
          </span>
        </p>
      ) : null}
    </section>
  );
}
