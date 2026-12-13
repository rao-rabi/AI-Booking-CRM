import { Pencil, Plus } from 'lucide-react';

import { TreatmentIcon } from '@/shared/components/art/treatment-icon';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';

import type { NhsCharges, Service } from '../data/practice-repo';
import { NhsChargesForm } from './nhs-charges-form';
import { ServiceDialog } from './service-dialog';

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

type Props = { services: Service[]; nhsCharges: NhsCharges | null; canEdit: boolean };

/** Treatments the practice offers, and the NHS charges it applies. */
export function ServicesOverview({ services, nhsCharges, canEdit }: Props) {
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="sr-only">Treatments</h2>
          <p className="text-sm text-muted-foreground">
            {canEdit
              ? 'Treatments patients can book.'
              : 'Only the practice owner can change treatments and charges.'}
          </p>
        </div>
        {canEdit ? (
          <ServiceDialog
            trigger={
              <Button className="h-10">
                <Plus /> Add treatment
              </Button>
            }
          />
        ) : null}
      </div>
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {services.map((s) => (
          <li key={s.id} className="flex items-center gap-3 px-4 py-3 md:gap-4 md:px-5">
            <TreatmentIcon name={s.name} className="size-12 shrink-0 md:size-14" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{s.name}</span>
              <span className="mt-0.5 flex flex-wrap gap-1.5 text-xs text-muted-foreground">
                <span className="rounded-full bg-muted px-2 py-0.5">{s.durationMin} min</span>
                {s.bufferMin ? (
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    + {s.bufferMin} min clean-up
                  </span>
                ) : null}
              </span>
            </span>
            <span className="font-semibold tabular-nums">{pounds.format(s.pricePence / 100)}</span>
            {canEdit ? (
              <ServiceDialog
                service={s}
                trigger={
                  <Button variant="ghost" size="icon" aria-label={`Edit ${s.name}`}>
                    <Pencil />
                  </Button>
                }
              />
            ) : null}
          </li>
        ))}
      </ul>
      <Card className="gap-4 p-4 md:p-6">
        <div>
          <h3 className="font-semibold">NHS patient charges</h3>
          <p className="text-sm text-muted-foreground">
            Set these each April from the charges for your nation. They are never filled in
            automatically.
          </p>
        </div>
        <NhsChargesForm charges={nhsCharges} canEdit={canEdit} />
      </Card>
    </div>
  );
}
