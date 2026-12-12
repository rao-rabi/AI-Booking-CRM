'use client';

import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

import type { BookingPageData } from '../api/get-booking-page';
import type { RequestOutcome } from '../api/request-outcome';
import { useBookingFlow } from '../hooks/use-booking-flow';
import { BookingSummary } from './booking-summary';
import { ClinicianStep } from './clinician-step';
import { DetailsStep } from './details-step';
import { DoneStep } from './done-step';
import { Stepper } from './stepper';
import { TimeStep } from './time-step';
import { TreatmentStep } from './treatment-step';

const TITLES = {
  treatment: 'What would you like to book?',
  clinician: 'Who would you like to see?',
  time: 'Pick a time that suits you',
  details: 'Your details',
  done: 'Request sent',
};

/** The booking steps: holds the choices and shows one step at a time. */
export function BookingFlow({ slug, practice, today, siteKey }: BookingPageData) {
  const flow = useBookingFlow(today);
  const { state } = flow;
  const [outcome, setOutcome] = useState<Extract<RequestOutcome, { ok: true }> | null>(null);
  const treatment = practice.treatments.find((t) => t.id === state.treatmentId);
  const clinician = practice.clinicians.find((c) => c.id === state.slot?.staffId);

  return (
    <section
      id="book"
      aria-labelledby="step-title"
      className="relative mx-auto -mt-20 flex max-w-6xl scroll-mt-6 flex-col gap-6 rounded-[2rem] border bg-card p-5 shadow-2xl sm:p-8 lg:-mt-24"
    >
      <Stepper current={state.step} />
      <div className="flex items-center gap-3">
        {state.step !== 'treatment' && state.step !== 'done' ? (
          <button
            type="button"
            onClick={flow.back}
            aria-label="Back"
            className="grid size-10 place-items-center rounded-full border transition-colors hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        <h2 id="step-title" className="text-xl font-semibold sm:text-2xl">
          {TITLES[state.step]}
        </h2>
      </div>
      <div key={state.step} className="animate-fade-up">
        {state.step === 'treatment' ? (
          <TreatmentStep
            treatments={practice.treatments}
            selectedId={state.treatmentId}
            onSelect={flow.chooseTreatment}
          />
        ) : state.step === 'clinician' ? (
          <ClinicianStep
            clinicians={practice.clinicians}
            selectedId={state.staffId}
            onSelect={flow.chooseClinician}
          />
        ) : state.step === 'time' && state.treatmentId ? (
          <TimeStep
            slug={slug}
            today={today}
            serviceId={state.treatmentId}
            staffId={state.staffId}
            date={state.date}
            onDate={flow.chooseDate}
            onSlot={flow.chooseSlot}
          />
        ) : state.step === 'details' && treatment && state.slot ? (
          <DetailsStep
            request={{
              slug,
              serviceId: treatment.id,
              staffId: state.slot.staffId,
              date: state.date,
              time: state.slot.time,
            }}
            siteKey={siteKey}
            summary={
              <BookingSummary
                treatment={treatment.name}
                clinician={clinician?.name ?? ''}
                date={state.date}
                time={state.slot.time}
              />
            }
            onDone={(result) => {
              setOutcome(result);
              flow.finish();
            }}
          />
        ) : outcome ? (
          <DoneStep emailSent={outcome.emailSent} demoConfirmPath={outcome.demoConfirmPath} />
        ) : null}
      </div>
    </section>
  );
}
