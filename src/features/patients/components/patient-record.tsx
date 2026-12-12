import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Card } from '@/shared/components/ui/card';
import { localDate } from '@/shared/lib/time/zoned';

import type { ChartEntry, Clinician, Treatment } from '../data/chart-repo';
import type { AccessEntry, Allergy, MedicalProfile } from '../data/medical-repo';
import type { PatientDetails } from '../data/patient-repo';
import { AccessLog } from './access-log';
import { AllergiesCard } from './allergies-card';
import { DetailsForm } from './details-form';
import { MedicalHistoryForm } from './medical-history-form';
import { PatientHeader } from './patient-header';
import { ToothChart } from './tooth-chart';
import { TreatmentNotes } from './treatment-notes';

type Props = {
  details: PatientDetails;
  medical: {
    profile: MedicalProfile;
    allergies: Allergy[];
    access: AccessEntry[];
    entries: ChartEntry[];
    treatments: Treatment[];
    clinicians: Clinician[];
  };
  viewerId: string;
  timeZone: string;
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card className="gap-4 p-4 md:p-6">
      <div>
        <h3 className="font-semibold">{title}</h3>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </Card>
  );
}

/** One patient's record: details, medical history, allergies and who has seen it. */
export function PatientRecord({ details, medical, viewerId, timeZone }: Props) {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Link
        href="/patients"
        className="flex h-10 items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All patients
      </Link>
      <PatientHeader patient={details} allergies={medical.allergies} />
      <Section title="Details">
        <DetailsForm patient={details} />
      </Section>
      <div className="grid gap-4 md:gap-6 xl:grid-cols-2">
        <Section
          title="Medical history"
          description="Ask the patient to confirm this at every check-up."
        >
          <MedicalHistoryForm patientId={details.id} profile={medical.profile} />
        </Section>
        <Section title="Allergies">
          <AllergiesCard patientId={details.id} allergies={medical.allergies} />
        </Section>
      </div>
      <Section
        title="Tooth chart"
        description="Choose a tooth to record a finding. Shown in Palmer notation."
      >
        <ToothChart patientId={details.id} entries={medical.entries} />
      </Section>
      <Section title="Treatment notes">
        <TreatmentNotes
          patientId={details.id}
          treatments={medical.treatments}
          clinicians={medical.clinicians}
          today={localDate(new Date(), timeZone)}
        />
      </Section>
      <Section
        title="Record access"
        description="Every opening and change of this record is logged."
      >
        <AccessLog entries={medical.access} viewerId={viewerId} timeZone={timeZone} />
      </Section>
    </div>
  );
}
