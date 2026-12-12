'use client';

import { cn } from 'cn';
import { Search } from 'lucide-react';
import { useId, useState } from 'react';

import { Input } from '@/shared/components/ui/input';

import type { PatientOption } from '../data/booking-options';

const MAX_RESULTS = 6;
const digits = (value: string) => value.replace(/\D/g, '');

type Props = { patients: PatientOption[]; value: string; onChange: (id: string) => void };

/** Find a patient by name or phone; the list stays short so it works on a phone. */
export function PatientPicker({ patients, value, onChange }: Props) {
  const [query, setQuery] = useState('');
  const listId = useId();
  const selected = patients.find((p) => p.id === value);
  const needle = query.trim().toLowerCase();
  const matches = patients
    .filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        (digits(needle).length > 2 && digits(p.phone ?? '').includes(digits(needle))),
    )
    .slice(0, MAX_RESULTS);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="patient"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={selected ? selected.name : 'Search by name or phone'}
          aria-controls={listId}
          maxLength={100}
          className="pl-9"
        />
      </div>
      <ul id={listId} role="listbox" aria-label="Patients" className="flex flex-col gap-1">
        {matches.map((patient) => (
          <li key={patient.id} role="option" aria-selected={patient.id === value}>
            <button
              type="button"
              onClick={() => onChange(patient.id)}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                patient.id === value ? 'border-primary bg-accent' : 'hover:bg-muted',
              )}
            >
              <span className="truncate font-medium">{patient.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{patient.phone}</span>
            </button>
          </li>
        ))}
        {matches.length === 0 ? (
          <li className="px-1 text-sm text-muted-foreground">No patients match “{query}”.</li>
        ) : null}
      </ul>
    </div>
  );
}
