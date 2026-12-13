'use client';

import { useRef } from 'react';

import { PasswordInput } from '@/shared/components/password-input';
import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { useSave } from '@/shared/hooks/use-save';

import { changePasswordAction } from '../api/profile-actions';

const FIELDS = [
  { name: 'currentPassword', label: 'Current password', autoComplete: 'current-password' },
  {
    name: 'newPassword',
    label: 'New password (at least 12 characters)',
    autoComplete: 'new-password',
  },
  { name: 'confirmPassword', label: 'New password again', autoComplete: 'new-password' },
] as const;

/** Change your password; your current one is checked first. */
export function PasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  const { pending, error, saved, save } = useSave();
  const submit = (data: FormData) =>
    save(
      () => changePasswordAction(Object.fromEntries(data)),
      () => form.current?.reset(),
    );
  return (
    <form ref={form} action={submit} className="flex max-w-sm flex-col gap-4">
      {FIELDS.map((field) => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <Label htmlFor={field.name}>{field.label}</Label>
          <PasswordInput id={field.name} name={field.name} autoComplete={field.autoComplete} />
        </div>
      ))}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending} className="h-10">
          Change password
        </Button>
        <FormStatus error={error} saved={saved} />
      </div>
    </form>
  );
}
