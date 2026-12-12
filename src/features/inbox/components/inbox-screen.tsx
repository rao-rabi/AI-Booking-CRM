import { Molly } from '@/shared/components/molly/molly';

import type { InboxView } from '../api/get-inbox';
import { ChannelBadge } from './channel-badge';
import { ManualPanel } from './manual-panel';
import { MessageList } from './message-list';
import { ProposalCard } from './proposal-card';
import { receivedAt } from './received-at';

type Props = InboxView & { timeZone: string };

/** Waiting messages beside the open one; stacked on phones. */
export function InboxScreen({ waiting, selected, timeZone }: Props) {
  if (!selected) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
        <Molly pose="sleep" className="size-36" />
        <h1 className="mt-4 text-lg font-semibold">All caught up</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Molly will wake up when a patient writes in, with a suggested next step for you to
          approve.
        </p>
      </div>
    );
  }
  const { message, suggestion } = selected;
  return (
    <div className="grid gap-4 lg:grid-cols-[20rem_1fr] lg:items-start">
      <h1 className="sr-only">AI Inbox</h1>
      <MessageList messages={waiting} selectedId={message.id} timeZone={timeZone} />
      <article
        aria-labelledby="message-from"
        className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-6"
      >
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="message-from" className="font-semibold">
              {message.customerName ?? 'Unknown sender'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {receivedAt(message.createdAt, timeZone)}
            </p>
          </div>
          <ChannelBadge channel={message.channel} />
        </header>
        <p className="text-sm whitespace-pre-wrap">{message.body}</p>
        {suggestion ? (
          <ProposalCard
            messageId={message.id}
            eventId={suggestion.eventId}
            proposal={suggestion.proposal}
            canReply={message.customerId !== null}
          />
        ) : (
          <ManualPanel messageId={message.id} />
        )}
      </article>
    </div>
  );
}
