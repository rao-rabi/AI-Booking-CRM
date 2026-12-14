'use client';

import { Sparkles } from 'lucide-react';

import type { PublicPractice } from '../data/public-practice-repo';
import { ChoiceCard } from './choice-card';
import { ClinicianPhoto } from '@/shared/components/art/clinician-photo';

const ROLE: Record<string, string> = {
  dentist: 'Dentist',
  hygienist: 'Hygienist',
  therapist: 'Dental therapist',
};

type Props = {
  clinicians: PublicPractice['clinicians'];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export function ClinicianStep({ clinicians, selectedId, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <ChoiceCard
        delay={0}
        onSelect={() => onSelect(null)}
        className="items-center justify-center gap-3 bg-linear-to-br from-accent to-card p-5 text-center"
      >
        <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <Sparkles className="size-6" aria-hidden="true" />
        </span>
        <span className="font-semibold">First available</span>
        <span className="text-sm text-muted-foreground">
          The earliest time with anyone suitable
        </span>
      </ChoiceCard>
      {clinicians.map((clinician, i) => (
        <ChoiceCard
          key={clinician.id}
          delay={i + 1}
          selected={clinician.id === selectedId}
          onSelect={() => onSelect(clinician.id)}
        >
          <ClinicianPhoto
            name={clinician.name}
            photo={clinician.photo}
            className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-sidebar via-sidebar/80 to-transparent p-4 pt-12 text-white">
            <span className="font-semibold">{clinician.name}</span>
            <span className="text-xs text-sidebar-foreground">
              {ROLE[clinician.role] ?? 'Clinician'}
              {clinician.gdcNumber ? ` · GDC ${clinician.gdcNumber}` : ''}
            </span>
          </span>
        </ChoiceCard>
      ))}
    </div>
  );
}
