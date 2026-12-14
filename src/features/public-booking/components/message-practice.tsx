'use client';

import { CheckCircle2, MessageSquare } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';

import { MessageForm } from './message-form';

type Props = { slug: string; siteKey: string; practiceName: string };

/** A question instead of a booking. Opens on request, so the bot check loads only when needed. */
export function MessagePractice({ slug, siteKey, practiceName }: Props) {
  const [state, setState] = useState<'closed' | 'open' | 'sent'>('closed');

  return (
    <section
      aria-labelledby="message-heading"
      className="mx-auto mt-8 flex max-w-6xl flex-col gap-4 rounded-3xl border bg-card p-5 sm:p-8"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
          <MessageSquare className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="message-heading" className="text-lg font-semibold">
            Have a question?
          </h2>
          <p className="text-sm text-muted-foreground">
            Message {practiceName} and the team will reply by email.
          </p>
        </div>
      </div>
      {state === 'closed' ? (
        <Button
          variant="outline"
          className="h-11 self-start rounded-full px-6"
          onClick={() => setState('open')}
        >
          Message the practice
        </Button>
      ) : null}
      {state === 'open' ? (
        <MessageForm slug={slug} siteKey={siteKey} onSent={() => setState('sent')} />
      ) : null}
      {state === 'sent' ? (
        <p role="status" className="flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
          Thanks, your message is with the team. They&apos;ll reply by email.
        </p>
      ) : null}
    </section>
  );
}
