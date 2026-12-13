'use client';

import { X } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';

import { removeFromWaitlistAction } from '../api/waitlist-actions';

export function RemoveButton({ entryId, name }: { entryId: string; name: string }) {
  const { pending, save } = useSave();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-10"
      disabled={pending}
      aria-label={`Take ${name} off the waiting list`}
      onClick={() => save(() => removeFromWaitlistAction({ entryId }))}
    >
      <X />
    </Button>
  );
}
