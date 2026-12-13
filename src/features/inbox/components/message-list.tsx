import Link from 'next/link';

import { cn } from 'cn';

import type { InboxMessage } from '../data/inbox-repo';
import type { Urgency } from '../use-cases/detect-urgency';
import { ChannelBadge } from './channel-badge';
import { receivedAt } from './received-at';
import { UrgentPill } from './urgent-pill';

type Props = {
  messages: (InboxMessage & { urgency: Urgency | null })[];
  selectedId: string | undefined;
  timeZone: string;
};

/** Messages waiting for someone; the selected one is marked for screen readers too. */
export function MessageList({ messages, selectedId, timeZone }: Props) {
  return (
    <nav aria-label="Waiting messages">
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        {messages.map((message) => (
          <li key={message.id}>
            <Link
              href={`/inbox?m=${message.id}`}
              aria-current={message.id === selectedId ? 'true' : undefined}
              className={cn(
                'flex flex-col gap-1.5 px-4 py-3 outline-none hover:bg-accent focus-visible:bg-accent',
                message.id === selectedId && 'bg-accent',
                message.urgency && 'border-l-4 border-l-destructive',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">
                  {message.customerName ?? 'Unknown sender'}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {receivedAt(message.createdAt, timeZone)}
                </span>
              </span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{message.body}</span>
              <span className="flex flex-wrap items-center gap-2">
                {message.urgency ? <UrgentPill urgency={message.urgency} /> : null}
                <ChannelBadge channel={message.channel} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
