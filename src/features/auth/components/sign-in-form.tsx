'use client';

import { AlertCircle, Loader2, Mail } from 'lucide-react';
import { useActionState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { signInAction } from '../api/sign-in-action';
import type { SignInState } from '../data/sign-in-schema';
import { PasswordInput } from './password-input';

const initialState: SignInState = { error: null, email: '' };

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInAction, initialState);
  const message = state.error ?? notice;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <div className="relative">
          <Mail
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={state.email}
            key={state.email}
            autoComplete="email"
            placeholder="you@practice.co.uk"
            required
            maxLength={254}
            className="h-11 pl-9"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" />
      </div>
      <div role="alert" aria-live="polite">
        {message ? (
          <p className="flex items-start gap-2 rounded-lg bg-destructive-soft px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {message}
          </p>
        ) : null}
      </div>
      <Button type="submit" size="lg" disabled={pending} className="h-11">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
