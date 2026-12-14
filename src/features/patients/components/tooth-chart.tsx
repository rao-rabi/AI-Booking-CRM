'use client';

import { cn } from 'cn';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { addChartEntryAction } from '../api/patient-actions';
import type { ChartEntry } from '../data/chart-repo';
import {
  CHART_ROWS,
  CONDITION_LABELS,
  CONDITIONS,
  currentState,
  needsTreatment,
  palmer,
} from '../data/tooth-chart';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';
import { SELECT_CLASS } from '@/shared/components/select-class';

type Props = { patientId: string; entries: ChartEntry[] };

/** The adult chart: pick a tooth, record a finding. The newest finding is the tooth's state. */
export function ToothChart({ patientId, entries }: Props) {
  const [tooth, setTooth] = useState<number | null>(null);
  const { pending, error, saved, save } = useSave();
  const state = currentState(entries);
  const submit = (form: FormData) =>
    save(() => addChartEntryAction({ patientId, tooth, ...Object.fromEntries(form) }));

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto pb-1">
        <div role="group" aria-label="Tooth chart" className="flex min-w-max flex-col gap-1.5">
          {CHART_ROWS.map((row, r) => (
            <div key={r} className="flex gap-1">
              {row.map((fdi, i) => {
                const finding = state.get(fdi);
                return (
                  <button
                    key={fdi}
                    type="button"
                    aria-pressed={tooth === fdi}
                    aria-label={`${palmer(fdi)}${finding ? `: ${CONDITION_LABELS[finding.condition].label}` : ''}`}
                    onClick={() => setTooth(fdi)}
                    className={cn(
                      'flex size-10 flex-col items-center justify-center rounded-md border text-[0.6875rem] leading-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      i === 8 && 'ml-2',
                      !finding && 'bg-card hover:bg-accent',
                      finding &&
                        needsTreatment(finding.condition) &&
                        'border-destructive/50 bg-destructive-soft',
                      finding &&
                        finding.condition === 'missing' &&
                        'bg-muted text-muted-foreground line-through',
                      finding &&
                        !needsTreatment(finding.condition) &&
                        finding.condition !== 'missing' &&
                        'border-primary/40 bg-accent',
                      tooth === fdi && 'ring-2 ring-primary',
                    )}
                  >
                    <span className="font-semibold">{palmer(fdi)}</span>
                    {finding ? <span>{CONDITION_LABELS[finding.condition].code}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {CONDITIONS.map((c) => `${CONDITION_LABELS[c].code} ${CONDITION_LABELS[c].label}`).join(
          ' · ',
        )}
      </p>
      <form
        onSubmit={onFormSubmit(submit)}
        className="grid gap-3 sm:grid-cols-[auto_1fr_2fr_auto] sm:items-end"
      >
        <p className="flex h-10 items-center text-sm font-medium">
          {tooth ? `Tooth ${palmer(tooth)}` : 'Choose a tooth'}
        </p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="condition">Finding</Label>
          <select id="condition" name="condition" defaultValue="caries" className={SELECT_CLASS}>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {CONDITION_LABELS[c].label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="chart-note">Note</Label>
          <Input
            id="chart-note"
            name="note"
            maxLength={200}
            placeholder="Distal surface"
            className="h-10"
          />
        </div>
        <Button type="submit" disabled={pending || tooth === null} className="h-10">
          Add finding
        </Button>
      </form>
      <FormStatus error={error} saved={saved} />
    </div>
  );
}
