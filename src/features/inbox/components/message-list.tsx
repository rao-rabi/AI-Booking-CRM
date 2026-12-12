import Link from 'next/link';

import { cn } from 'cn';

import type { InboxMessage } from '../data/inbox-repo';
import { ChannelBadge } from './channel-badge';
import { receivedAt } from './received-at';

type Props = { messages: InboxMessage[]; selectedId: string | undefined; timeZone: string };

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
              <ChannelBadge channel={message.channel} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
