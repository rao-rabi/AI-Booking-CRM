import { ArrowRight, MessagesSquare } from 'lucide-react';
import Link from 'next/link';

/** How many patient messages are waiting for a reply, with the way in. */
export function InboxSnapshot({ waiting }: { waiting: number }) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-ai-soft text-ai">
          <MessagesSquare className="size-5" aria-hidden="true" />
        </span>
        <p>
          <span className="block text-3xl font-bold tabular-nums">{waiting}</span>
          <span className="text-sm text-muted-foreground">
            {waiting === 1 ? 'message waiting' : 'messages waiting'}
          </span>
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        {waiting === 0
          ? 'All caught up. New patient messages will appear here.'
          : 'Patients are waiting for a reply.'}
      </p>
      <Link
        href="/inbox"
        className="mt-auto inline-flex h-10 items-center gap-1.5 self-start rounded-md text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Open the Inbox <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
