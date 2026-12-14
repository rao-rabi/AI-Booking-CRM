'use client';

import { Camera, Trash2 } from 'lucide-react';
import { useId, useRef } from 'react';

import { Button } from '@/shared/components/ui/button';

import { usePhotoUpload } from '../hooks/use-photo-upload';

type Props = { staffId: string; name: string; hasPhoto: boolean };

/** The owner's controls for a clinician's portrait. */
export function PhotoControl({ staffId, name, hasPhoto }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const hint = useId();
  const { pending, error, upload, remove } = usePhotoUpload(staffId);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-10"
          disabled={pending}
          aria-describedby={hint}
          onClick={() => input.current?.click()}
        >
          <Camera aria-hidden="true" />
          {pending ? 'Saving…' : hasPhoto ? 'Change photo' : 'Add photo'}
        </Button>
        {hasPhoto ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10"
            disabled={pending}
            aria-label={`Remove ${name}'s photo`}
            onClick={() => void remove()}
          >
            <Trash2 />
          </Button>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void upload(file);
        }}
      />
      <p id={hint} className="text-xs text-muted-foreground">
        Shown on your booking page. Ask the clinician first.
      </p>
      <p role="status" className="text-xs text-destructive empty:hidden">
        {error}
      </p>
    </div>
  );
}
