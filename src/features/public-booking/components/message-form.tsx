'use client';

import { useCallback, useState } from 'react';

import { onFormSubmit } from '@/shared/hooks/use-save';
import { Field } from '@/shared/components/field';
import { FormStatus } from '@/shared/components/form-status';
import { TurnstileWidget } from '@/shared/components/turnstile-widget';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';

import { messagePracticeAction } from '../api/message-practice-action';
import { MESSAGE_MAX } from '../data/message-schema';

type Props = { slug: string; siteKey: string; onSent: () => void };

/** Name, contact details and the question, checked for bots before it is sent. */
export function MessageForm({ slug, siteKey, onSent }: Props) {
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const onToken = useCallback((value: string) => setToken(value), []);

  async function submit(form: FormData) {
    setPending(true);
    const outcome = await messagePracticeAction({
      slug,
      name: form.get('name'),
      phone: form.get('phone'),
      email: form.get('email'),
      body: form.get('body'),
      website: form.get('website') ?? '',
      turnstileToken: token,
    }).catch(() => ({ ok: false as const, message: 'Something went wrong. Please try again.' }));
    setPending(false);
    if (outcome.ok) onSent();
    else setError(outcome.message);
  }

  return (
    <form onSubmit={onFormSubmit(submit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="msg-name" name="name" label="Full name" autoComplete="name" required />
        <Field
          id="msg-phone"
          name="phone"
          label="UK mobile or phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="07700 900123"
          required
        />
      </div>
      <Field id="msg-email" name="email" label="Email" type="email" autoComplete="email" required />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="msg-body">Your message</Label>
        <Textarea
          id="msg-body"
          name="body"
          required
          minLength={5}
          maxLength={MESSAGE_MAX}
          rows={4}
        />
        <p className="text-xs text-muted-foreground">
          Please don&apos;t include medical details. For emergencies call the practice or 111.
        </p>
      </div>
      {/* Hidden from people and screen readers; bots fill it in and are ignored. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="msg-website">Website</label>
        <input id="msg-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <TurnstileWidget siteKey={siteKey} onToken={onToken} />
      <Button
        type="submit"
        disabled={pending || !token}
        className="h-11 self-start rounded-full px-6"
      >
        {pending ? 'Sending…' : 'Send message'}
      </Button>
      <FormStatus error={error} saved={false} />
    </form>
  );
}
