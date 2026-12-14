'use client';

import { UserRoundPlus } from 'lucide-react';
import { useState, useTransition } from 'react';

import { onFormSubmit, SAVE_FAILED } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { addSenderAction } from '../api/add-sender-action';

type Props = { messageId: string; suggested: { name: string; phone: string } | null };

/** Unknown sender: add them as a patient, pre-filled from what Molly read, before booking. */
export function AddSenderForm({ messageId, suggested }: Props) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const submit = (form: FormData) =>
    start(async () => {
      const result = await addSenderAction({
        messageId,
        name: form.get('name'),
        phone: form.get('phone'),
        email: '',
      }).catch(() => ({ ok: false as const, message: SAVE_FAILED }));
      setError(result.ok ? null : result.message);
    });
  return (
    <form
      onSubmit={onFormSubmit(submit)}
      className="flex flex-col gap-3 rounded-2xl border border-warning/40 bg-warning-soft/60 p-4"
    >
      <p className="flex items-start gap-2 text-sm">
        <UserRoundPlus className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <span>
          <strong className="font-semibold">New to the practice?</strong> Add them as a patient to
          book and reply.
          {suggested ? ' Molly filled this in from the message: check it first.' : ''}
        </span>
      </p>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sender-name">Full name</Label>
          <Input
            id="sender-name"
            name="name"
            required
            defaultValue={suggested?.name}
            className="h-10 bg-card"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sender-phone">UK phone</Label>
          <Input
            id="sender-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            defaultValue={suggested?.phone}
            placeholder="07700 900123"
            className="h-10 bg-card"
          />
        </div>
        <Button type="submit" className="h-10" disabled={pending}>
          {pending ? 'Adding…' : 'Add as patient'}
        </Button>
      </div>
      <FormStatus error={error} saved={false} />
    </form>
  );
}
