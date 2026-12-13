import type { InboxView } from '../api/get-inbox';
import { AddSenderForm } from './add-sender-form';
import { AskMollyPanel } from './ask-molly-panel';
import { ChannelBadge } from './channel-badge';
import { InboxHero } from './inbox-hero';
import { MessageList } from './message-list';
import { ProposalCard } from './proposal-card';
import { receivedAt } from './received-at';
import { UrgentBanner } from './urgent-banner';

type Props = InboxView & { timeZone: string; practice: string };

/** The greeting and how-to on top; waiting messages beside the open one below. */
export function InboxScreen({ waiting, aiLeft, selected, timeZone, practice }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <InboxHero
        waiting={waiting.length}
        urgent={waiting.filter((message) => message.urgency).length}
        aiLeft={aiLeft}
        practice={practice}
        timeZone={timeZone}
      />
      {selected ? (
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr] lg:items-start">
          <MessageList messages={waiting} selectedId={selected.message.id} timeZone={timeZone} />
          <article
            aria-labelledby="message-from"
            className="flex flex-col gap-5 rounded-2xl border bg-card p-4 sm:p-6"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="message-from" className="font-semibold">
                  {selected.message.customerName ?? 'Unknown sender'}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {receivedAt(selected.message.createdAt, timeZone)}
                </p>
              </div>
              <ChannelBadge channel={selected.message.channel} />
            </header>
            {selected.urgency ? <UrgentBanner urgency={selected.urgency} /> : null}
            <blockquote className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm whitespace-pre-wrap">
              {selected.message.body}
            </blockquote>
            {selected.message.customerId ? null : (
              <AddSenderForm
                key={selected.suggestion?.eventId ?? 'none'}
                messageId={selected.message.id}
                suggested={selected.suggestion?.proposal.sender ?? null}
              />
            )}
            {selected.suggestion ? (
              <ProposalCard
                messageId={selected.message.id}
                eventId={selected.suggestion.eventId}
                proposal={selected.suggestion.proposal}
                canReply={selected.message.customerId !== null}
              />
            ) : (
              <AskMollyPanel messageId={selected.message.id} />
            )}
          </article>
        </div>
      ) : null}
    </div>
  );
}
