'use client';

import { CalendarCheck, Sparkles } from 'lucide-react';

import { FormStatus } from '@/shared/components/form-status';
import { Molly } from '@/shared/components/molly/molly';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';
import { ukDate } from '@/shared/lib/time/format';

import { acceptProposalAction, discardProposalAction } from '../api/decision-actions';
import type { Proposal } from '../data/proposal-schema';

type Props = { messageId: string; eventId: string; proposal: Proposal; canReply: boolean };

/** Violet and unconfirmed until a person accepts: nothing here has happened yet. */
export function ProposalCard({ messageId, eventId, proposal, canReply }: Props) {
  const { pending, error, save } = useSave();
  const ids = { messageId, eventId };
  const { booking } = proposal;
  return (
    <section
      aria-labelledby="proposal-title"
      className="flex animate-fade-up flex-col gap-4 rounded-xl border border-ai/40 bg-ai-soft/40 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="proposal-title" className="flex items-center gap-2 font-semibold">
          <Molly pose="point" className="size-12" still />
          <Sparkles className="size-4 text-ai" aria-hidden="true" />
          Molly suggests
        </h2>
        <Badge variant="ai">AI suggested</Badge>
      </div>
      <p className="text-sm">{proposal.summary}</p>
      {booking ? (
        <p className="flex items-start gap-2 rounded-lg border bg-card p-3 text-sm">
          <CalendarCheck className="mt-0.5 size-4 shrink-0 text-ai" aria-hidden="true" />
          <span>
            Book <strong>{booking.serviceName}</strong> with {booking.staffName} on{' '}
            {ukDate(booking.date)} at {booking.time}. This time was checked against the diary.
          </span>
        </p>
      ) : null}
      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-medium text-muted-foreground">
          {canReply ? 'Reply to send' : 'Reply (sent once the sender is added as a patient)'}
        </h3>
        <p className="rounded-lg border bg-card p-3 text-sm whitespace-pre-wrap">
          {proposal.reply}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          className="h-10"
          disabled={pending || (booking !== null && !canReply)}
          onClick={() => save(() => acceptProposalAction(ids))}
        >
          Accept
        </Button>
        <Button
          variant="outline"
          className="h-10"
          disabled={pending}
          onClick={() => save(() => discardProposalAction(ids))}
        >
          Discard
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {booking && !canReply
          ? 'Add the sender as a patient above, then accept to book.'
          : booking
            ? 'Accept books this appointment and saves the reply. Discard keeps the message for you to handle.'
            : 'Accept saves the reply and closes the message. Discard keeps it for you to handle.'}
      </p>
      <FormStatus error={error} saved={false} />
    </section>
  );
}
