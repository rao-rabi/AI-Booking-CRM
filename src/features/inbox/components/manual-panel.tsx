'use client';

import { Sparkles } from 'lucide-react';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';

import { markHandledAction } from '../api/decision-actions';
import { suggestAction } from '../api/suggest-action';

/**
 * The AI runs only when someone asks, so a message nobody opens costs nothing. When it
 * can't help, the friendly reason shows here and the manual path stays one click away.
 */
export function ManualPanel({ messageId }: { messageId: string }) {
  const { pending, error, save } = useSave();
  return (
    <section aria-label="Handle this message" className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="h-10 border-ai/40 text-ai hover:bg-ai-soft"
          disabled={pending}
          onClick={() => save(() => suggestAction(messageId))}
        >
          <Sparkles aria-hidden="true" />
          {pending ? 'Reading message…' : 'Suggest next step'}
        </Button>
        <Button
          variant="ghost"
          className="h-10"
          disabled={pending}
          onClick={() => save(() => markHandledAction(messageId))}
        >
          Mark as handled
        </Button>
      </div>
      <FormStatus error={error} saved={false} />
    </section>
  );
}
