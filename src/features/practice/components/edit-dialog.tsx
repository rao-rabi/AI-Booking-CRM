'use client';

import { useState, type ReactNode } from 'react';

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
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';

type Props = {
  title: string;
  description: string;
  trigger: ReactNode;
  submitLabel: string;
  action: (form: Record<string, unknown>) => Promise<{ ok: true } | { ok: false; message: string }>;
  children: ReactNode;
};

/** A dialog holding one form; it closes when the server accepts the change. */
export function EditDialog({ title, description, trigger, submitLabel, action, children }: Props) {
  const [open, setOpen] = useState(false);
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) =>
    save(
      () => action(Object.fromEntries(form)),
      () => setOpen(false),
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onFormSubmit(submit)} className="flex flex-col gap-4">
          {children}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={pending} className="h-10">
              {submitLabel}
            </Button>
            <FormStatus error={error} saved={saved && !open} />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
