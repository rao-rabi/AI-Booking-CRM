'use client';

import type { PublicPractice } from '../data/public-practice-repo';
import { ChoiceCard } from './choice-card';
import { TreatmentIcon } from '@/shared/components/art/treatment-icon';

const price = (pence: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: pence % 100 ? 2 : 0,
  }).format(pence / 100);

type Props = {
  treatments: PublicPractice['treatments'];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function TreatmentStep({ treatments, selectedId, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {treatments.map((treatment, i) => (
        <ChoiceCard
          key={treatment.id}
          delay={i}
          selected={treatment.id === selectedId}
          onSelect={() => onSelect(treatment.id)}
          className="items-start gap-3 p-4 sm:p-5"
        >
          <TreatmentIcon
            name={treatment.name}
            className="size-16 [transform:translateZ(30px)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 sm:size-20"
          />
          <span className="font-semibold">{treatment.name}</span>
          <span className="mt-auto flex w-full flex-wrap items-center justify-between gap-1 text-sm text-muted-foreground">
            <span>{treatment.durationMin} min</span>
            <span className="font-medium text-foreground">from {price(treatment.pricePence)}</span>
          </span>
        </ChoiceCard>
      ))}
    </div>
  );
}
