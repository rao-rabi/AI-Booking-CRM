'use client';

import { AlertCircle, Building2, Loader2, Mail, UserRound } from 'lucide-react';
import { useActionState, useState } from 'react';

import { TurnstileWidget } from '@/shared/components/turnstile-widget';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';

import { signUpAction } from '../api/sign-up-action';
import { passwordStrength } from '../data/password-strength';
import type { SignUpState } from '../data/sign-up-schema';
import { CheckEmail } from './check-email';
import { IconField } from './icon-field';
import { PasswordInput } from '@/shared/components/password-input';
import { StrengthMeter } from './strength-meter';

/** Asks for a practice account. Approval comes later, from Adnexium Dental CRM. */
export function SignUpForm({ siteKey }: { siteKey: string }) {
  const [state, action, pending] = useActionState(signUpAction, {} satisfies SignUpState);
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const values = state.values ?? {};
  if (state.sent) return <CheckEmail email={values.email ?? email} />;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <IconField
          id="fullName"
          label="Your name"
          icon={UserRound}
          name="fullName"
          defaultValue={values.fullName}
          autoComplete="name"
          required
          maxLength={80}
        />
        <IconField
          id="practiceName"
          label="Practice name"
          icon={Building2}
          name="practiceName"
          defaultValue={values.practiceName}
          autoComplete="organization"
          required
          maxLength={100}
        />
      </div>
      <IconField
        id="email"
        label="Work email"
        icon={Mail}
        name="email"
        type="email"
        defaultValue={values.email}
        onChange={(event) => setEmail(event.target.value)}
        autoComplete="email"
        placeholder="you@practice.co.uk"
        required
        maxLength={254}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          onChange={setPassword}
          describedBy="password-strength"
        />
        <StrengthMeter id="password-strength" strength={passwordStrength(password, email)} />
      </div>
      {/* Hidden from people and screen readers; bots fill it in and give themselves away. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="turnstileToken" value={token} />
      <TurnstileWidget siteKey={siteKey} onToken={setToken} />
      <div role="alert" aria-live="polite">
        {state.error ? (
          <p className="flex items-start gap-2 rounded-lg bg-destructive-soft px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {state.error}
          </p>
        ) : null}
      </div>
      <Button type="submit" size="lg" disabled={pending} className="h-11">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        {pending ? 'Sending your request…' : 'Request access'}
      </Button>
    </form>
  );
}
