'use client';

import { useCallback, useState } from 'react';

import { onFormSubmit } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import type { RequestOutcome } from '../api/request-outcome';
import { requestBookingAction } from '../api/request-booking-action';
import { TurnstileWidget } from '@/shared/components/turnstile-widget';

type Props = {
  request: { slug: string; serviceId: string; staffId: string; date: string; time: string };
  siteKey: string;
  summary: React.ReactNode;
  onDone: (outcome: Extract<RequestOutcome, { ok: true }>) => void;
};

export function DetailsStep({ request, siteKey, summary, onDone }: Props) {
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // One key per visit to this form: a double tap or a retry books once.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const onToken = useCallback((value: string) => setToken(value), []);

  async function submit(form: FormData) {
    setPending(true);
    const outcome = await requestBookingAction({
      ...request,
      name: form.get('name'),
      phone: form.get('phone'),
      email: form.get('email'),
      website: form.get('website') ?? '',
      turnstileToken: token,
      idempotencyKey,
    }).catch(() => ({ ok: false as const, message: 'Something went wrong. Please try again.' }));
    setPending(false);
    if (outcome.ok) onDone(outcome);
    else setError(outcome.message);
  }

  return (
    <form onSubmit={onFormSubmit(submit)} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-4">
        <Field id="name" label="Full name" autoComplete="name" />
        <Field
          id="phone"
          label="UK mobile or phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="07700 900123"
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          hint="We'll send a link to confirm your booking."
        />
        {/* Hidden from people and screen readers; bots fill it in and are ignored. */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <TurnstileWidget siteKey={siteKey} onToken={onToken} />
        <Button type="submit" disabled={pending || !token} className="h-12 rounded-full text-base">
          {pending ? 'Holding your time…' : 'Request appointment'}
        </Button>
        <FormStatus error={error} saved={false} />
      </div>
      {summary}
    </form>
  );
}

type FieldProps = { id: string; label: string; hint?: string } & React.ComponentProps<typeof Input>;

function Field({ id, label, hint, ...input }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        required
        className="h-11 bg-card"
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...input}
      />
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
