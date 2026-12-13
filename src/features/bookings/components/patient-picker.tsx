'use client';

import { cn } from 'cn';
import { Loader2, Search } from 'lucide-react';
import { useId, useState } from 'react';

import { Input } from '@/shared/components/ui/input';

import type { PatientOption } from '../data/patient-search';
import { usePatientSearch } from '@/shared/hooks/use-patient-search';

type Props = { value: PatientOption | null; onChange: (patient: PatientOption) => void };

/** Find a patient by name or phone; results come from the server, a few at a time. */
export function PatientPicker({ value, onChange }: Props) {
  const [query, setQuery] = useState('');
  const listId = useId();
  const search = usePatientSearch(query);
  const patients = search.status === 'ready' ? search.patients : [];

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
          placeholder={value ? value.name : 'Search by name or phone'}
          aria-controls={listId}
          autoComplete="off"
          maxLength={100}
          className="pl-9"
        />
        {search.status === 'loading' ? (
          <Loader2
            aria-label="Searching"
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
          />
        ) : null}
      </div>
      <ul id={listId} role="listbox" aria-label="Patients" className="flex flex-col gap-1">
        {patients.map((patient) => (
          <li key={patient.id} role="option" aria-selected={patient.id === value?.id}>
            <button
              type="button"
              onClick={() => onChange(patient)}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                patient.id === value?.id ? 'border-primary bg-accent' : 'hover:bg-muted',
              )}
            >
              <span className="truncate font-medium">{patient.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{patient.phone}</span>
            </button>
          </li>
        ))}
        {search.status === 'ready' && patients.length === 0 ? (
          <li className="px-1 text-sm text-muted-foreground">No patients match “{query}”.</li>
        ) : null}
        {search.status === 'failed' ? (
          <li className="px-1 text-sm text-destructive">
            Search is unavailable. Please try again.
          </li>
        ) : null}
      </ul>
    </div>
  );
}
