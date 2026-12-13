import { Molly } from '@/shared/components/molly/molly';

import type { ChatEntry } from '../hooks/use-molly-chat';
import { AnswerView } from './answer-view';

/** The conversation: your questions on the right, Molly's answers on the left. */
export function ChatLog({ entries, pending }: { entries: ChatEntry[]; pending: boolean }) {
  return (
    <ol className="flex flex-col gap-3" aria-live="polite" aria-busy={pending}>
      {entries.map((entry) =>
        entry.from === 'you' ? (
          <li
            key={entry.id}
            className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            {entry.text}
          </li>
        ) : (
          <li key={entry.id} className="flex animate-rise gap-2">
            <Molly pose="point" still className="mt-1 size-7 shrink-0" />
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border bg-card p-3">
              <AnswerView answer={entry.answer} />
            </div>
          </li>
        ),
      )}
      {pending ? (
        <li className="flex items-center gap-2 text-sm text-muted-foreground">
          <Molly pose="think" className="size-7" />
          Looking that up…
        </li>
      ) : null}
    </ol>
  );
}
