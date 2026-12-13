'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition, type FormEvent } from 'react';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';

import { addPatientAction } from '../api/add-patient-action';
import { NewPatientFields } from './new-patient-fields';

type Found = { id: string; name: string };

/** Registers a patient from the list. A known phone or email finds the existing record instead. */
export function AddPatientDialog() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<Found | null>(null);
  // onSubmit rather than a form action: React clears a form after its action, and staff
  // fixing a typo shouldn't have to retype everything.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    start(async () => {
      const result = await addPatientAction(Object.fromEntries(form));
      setError(result.ok ? null : result.message);
      setFound(result.ok && result.existing ? { id: result.id, name: result.existing.name } : null);
    });
  };
  const reset = () => {
    setError(null);
    setFound(null);
  };
  return (
    <Dialog onOpenChange={reset}>
      <DialogTrigger asChild>
        <Button className="h-10 shrink-0 gap-1.5" aria-label="Add patient">
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add patient</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none">
        <DialogHeader>
          <DialogTitle>Add a patient</DialogTitle>
          <DialogDescription>
            Name and a UK mobile or email is enough to book. Medical history comes later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <NewPatientFields />
          {found ? (
            <p role="status" className="rounded-lg bg-accent px-3 py-2 text-sm">
              {found.name} already has these details.{' '}
              <Link href={`/patients/${found.id}`} className="font-medium text-primary underline">
                Open their record
              </Link>
            </p>
          ) : (
            <FormStatus error={error} saved={false} />
          )}
          <Button type="submit" className="h-10" disabled={pending}>
            {pending ? 'Adding…' : 'Add patient'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
