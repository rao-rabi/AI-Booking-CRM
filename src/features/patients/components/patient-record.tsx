import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Card } from '@/shared/components/ui/card';
import { localDate } from '@/shared/lib/time/zoned';

import type { ChartEntry, Clinician, Treatment } from '../data/chart-repo';
import type { MessageEntry, Visit } from '../data/history-repo';
import type { AccessEntry, Allergy, MedicalProfile } from '../data/medical-repo';
import type { PatientDetails } from '../data/patient-repo';
import { AccessLog } from './access-log';
import { ArchivePanel } from './archive-panel';
import { AllergiesCard } from './allergies-card';
import { DetailsForm } from './details-form';
import { MedicalHistoryForm } from './medical-history-form';
import { PatientHeader } from './patient-header';
import { PatientHistory } from './patient-history';
import { RecordTabs } from './record-tabs';
import { ToothChart } from './tooth-chart';
import { TreatmentNotes } from './treatment-notes';
import { keepUntilLabel } from './visit-labels';

type Props = {
  details: PatientDetails;
  medical: {
    profile: MedicalProfile;
    allergies: Allergy[];
    access: AccessEntry[];
    entries: ChartEntry[];
    treatments: Treatment[];
    clinicians: Clinician[];
    visits: Visit[];
    messages: MessageEntry[];
  };
  viewerId: string;
  clinical: boolean;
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

/** One patient's record: who they are, then their details, medical record and history in tabs. */
export function PatientRecord({ details, medical, viewerId, clinical, timeZone }: Props) {
  const keepUntil = keepUntilLabel(details, timeZone);
  const tabs = [
    {
      value: 'overview',
      label: 'Overview',
      content: (
        <div className="grid gap-4 md:gap-6 xl:grid-cols-2">
          <Section title="Details">
            <DetailsForm patient={details} />
          </Section>
          <Section title="Allergies">
            <AllergiesCard
              patientId={details.id}
              allergies={medical.allergies}
              canEdit={clinical}
            />
          </Section>
          <Section title={details.archivedAt ? 'Archived patient' : 'Leaving the practice'}>
            <ArchivePanel
              patientId={details.id}
              name={details.name}
              archived={details.archivedAt !== null}
              keepUntil={keepUntil}
            />
          </Section>
        </div>
      ),
    },
    // Reception sees allergy alerts only; the database hides the rest from them too.
    clinical && {
      value: 'medical',
      label: 'Medical history',
      content: (
        <Section
          title="Medical history"
          description="Ask the patient to confirm this at every check-up."
        >
          <MedicalHistoryForm patientId={details.id} profile={medical.profile} />
        </Section>
      ),
    },
    clinical && {
      value: 'chart',
      label: 'Tooth chart',
      content: (
        <>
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
        </>
      ),
    },
    {
      value: 'history',
      label: 'History',
      count: medical.visits.length + medical.treatments.length + medical.messages.length,
      content: <PatientHistory sources={medical} timeZone={timeZone} />,
    },
    {
      value: 'access',
      label: 'Access log',
      content: <AccessLog entries={medical.access} viewerId={viewerId} timeZone={timeZone} />,
    },
  ];
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Link
        href="/patients"
        className="flex h-10 items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All patients
      </Link>
      <PatientHeader patient={details} allergies={medical.allergies} />
      <RecordTabs tabs={tabs.filter((tab) => tab !== false)} />
    </div>
  );
}
