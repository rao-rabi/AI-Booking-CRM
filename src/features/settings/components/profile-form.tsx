'use client';

import { Field } from '@/shared/components/field';
import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';
import { type MemberRole, ROLE_LABELS } from '@/shared/lib/security/permissions';

import { saveProfileAction } from '../api/profile-actions';
import type { Profile } from '../data/profile';

type Props = { profile: Profile; email: string; role: MemberRole };

/** Your name and job title, as colleagues see them; email and role are shown, not edited. */
export function ProfileForm({ profile, email, role }: Props) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) => save(() => saveProfileAction(Object.fromEntries(form)));
  return (
    <form onSubmit={onFormSubmit(submit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Your name"
          name="displayName"
          required
          maxLength={80}
          autoComplete="name"
          defaultValue={profile.displayName}
          placeholder="Dr Amira Hughes"
        />
        <Field
          label="Job title (optional)"
          name="jobTitle"
          maxLength={80}
          autoComplete="organization-title"
          defaultValue={profile.jobTitle ?? ''}
          placeholder="Practice manager"
        />
      </div>
      <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-muted-foreground">Signs in as</dt>
        <dd className="break-all">{email}</dd>
        <dt className="text-muted-foreground">Role</dt>
        <dd>
          {ROLE_LABELS[role]}{' '}
          <span className="text-muted-foreground">· set by the practice owner</span>
        </dd>
      </dl>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending} className="h-10">
          Save profile
        </Button>
        <FormStatus error={error} saved={saved} />
      </div>
    </form>
  );
}
