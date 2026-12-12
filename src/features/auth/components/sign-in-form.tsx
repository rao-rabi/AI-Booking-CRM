'use client';

import { useActionState } from 'react';

import { signInAction } from '../api/sign-in-action';
import type { SignInState } from '../data/sign-in-schema';

const initialState: SignInState = { error: null, email: '' };

const inputClass =
  'w-full border-b border-rule bg-transparent py-2 text-ink outline-none placeholder:text-pencil focus:border-ink';

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInAction, initialState);
  const message = state.error ?? notice;

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label className="flex flex-col gap-1 text-sm text-pencil">
        Email
        <input
          className={inputClass}
          type="email"
          name="email"
          defaultValue={state.email}
          key={state.email}
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-pencil">
        Password
        <input
          className={inputClass}
          type="password"
          name="password"
          autoComplete="current-password"
          required
          maxLength={200}
        />
      </label>
      <p role="alert" aria-live="polite" className="min-h-5 text-sm text-vermilion">
        {message}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="rounded-sm bg-ink px-4 py-2.5 text-card transition-colors hover:bg-vermilion disabled:opacity-60"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
