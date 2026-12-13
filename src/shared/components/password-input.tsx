'use client';

import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/shared/components/ui/input';

type Props = {
  id: string;
  name?: string;
  /** "new-password" on sign-up, so browsers offer to generate a strong one. */
  autoComplete?: 'current-password' | 'new-password';
  onChange?: (value: string) => void;
  describedBy?: string;
};

export function PasswordInput({
  id,
  name = 'password',
  autoComplete = 'current-password',
  onChange,
  describedBy,
}: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Lock
        className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        aria-describedby={describedBy}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        required
        maxLength={200}
        className="h-11 pr-11 pl-9"
      />
      <button
        type="button"
        onClick={() => setVisible((shown) => !shown)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}
