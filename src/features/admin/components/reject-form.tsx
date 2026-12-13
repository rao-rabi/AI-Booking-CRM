'use client';

import { useState, useTransition } from 'react';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';

import { rejectRequestAction } from '../api/decide-actions';

// Starting points only: the admin can edit any of them before sending.
const REASONS = [
  'We only work with UK dental practices at the moment.',
  'We couldn’t confirm this practice. Please reply with your practice website.',
  'Please sign up with your practice email address.',
];

/** Turning a request down needs a reason: the applicant sees it on their waiting page. */
export function RejectForm({ requestId, onCancel }: { requestId: string; onCancel: () => void }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const submit = () =>
    start(async () => {
      const result = await rejectRequestAction({ requestId, note });
      setError(result.ok ? null : result.message);
    });
  return (
    <div className="flex animate-rise flex-col gap-3 rounded-xl bg-muted/60 p-4">
      <Label htmlFor={`note-${requestId}`}>Why can’t we approve it? They will see this.</Label>
      <div className="flex flex-wrap gap-2">
        {REASONS.map((reason) => (
          <button
            key={reason}
            type="button"
            onClick={() => setNote(reason)}
            className="rounded-full border bg-card px-3 py-1.5 text-left text-xs transition-transform hover:-translate-y-0.5"
          >
            {reason}
          </button>
        ))}
      </div>
      <Textarea
        id={`note-${requestId}`}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={300}
        rows={3}
        className="bg-card"
      />
      <FormStatus error={error} saved={false} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" className="h-10" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button variant="destructive" className="h-10" onClick={submit} disabled={pending}>
          {pending ? 'Sending…' : 'Turn down and tell them'}
        </Button>
      </div>
    </div>
  );
}
