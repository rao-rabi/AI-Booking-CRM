'use client';

import { Info, Sparkles } from 'lucide-react';

import { Molly } from '@/shared/components/molly/molly';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';

import { markHandledAction } from '../api/decision-actions';
import { suggestAction } from '../api/suggest-action';

/**
 * The AI runs only when someone asks, so a message nobody opens costs nothing. When it
 * can't help, the friendly reason shows here and the manual path stays one click away.
 */
export function AskMollyPanel({ messageId }: { messageId: string }) {
  const { pending, error, save } = useSave();
  return (
    <section
      aria-label="Handle this message"
      className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ai/40 bg-ai-soft/30 p-5 text-center sm:flex-row sm:text-left"
    >
      <Molly pose={pending ? 'think' : 'point'} className="size-20 shrink-0" />
      <div className="flex flex-1 flex-col gap-3">
        <p className="text-sm" aria-live="polite">
          {pending
            ? 'Molly is reading the message and checking the diary…'
            : 'Want a head start? Molly will find a free time and draft a reply. Nothing happens until you accept.'}
        </p>
        <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
          <Button
            className="h-10 bg-ai text-white hover:bg-ai/90"
            disabled={pending}
            onClick={() => save(() => suggestAction(messageId))}
          >
            <Sparkles aria-hidden="true" />
            {pending ? 'Thinking…' : 'Ask Molly'}
          </Button>
          <Button
            variant="outline"
            className="h-10"
            disabled={pending}
            onClick={() => save(() => markHandledAction(messageId))}
          >
            I&apos;ve handled it myself
          </Button>
        </div>
        {error ? (
          <p role="status" className="flex items-start gap-2 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
