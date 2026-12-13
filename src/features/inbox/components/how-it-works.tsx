import { CircleCheck, MousePointerClick, Sparkles } from 'lucide-react';

const STEPS = [
  {
    icon: MousePointerClick,
    title: 'Pick a message',
    text: 'Choose a patient message from the list.',
  },
  {
    icon: Sparkles,
    title: 'Ask Molly',
    text: 'She finds a real free time and drafts a reply.',
    ai: true,
  },
  {
    icon: CircleCheck,
    title: 'You decide',
    text: 'Accept to book and reply, or discard and do it yourself.',
  },
];

/** Three steps, so someone new can use the page without being shown. */
export function HowItWorks() {
  return (
    <>
      <p className="mt-4 text-center text-sm text-muted-foreground sm:hidden">
        Pick a message, ask Molly, then accept or discard.
      </p>
      <ol
        className="mt-6 hidden gap-3 sm:grid sm:grid-cols-3"
        aria-label="How Molly works through the Inbox"
      >
        {STEPS.map(({ icon: Icon, title, text, ai }, i) => (
          <li
            key={title}
            style={{ animationDelay: `${300 + i * 90}ms` }}
            className="flex animate-fade-up items-start gap-3 rounded-2xl border bg-card/80 p-4 backdrop-blur"
          >
            <span
              className={
                ai
                  ? 'grid size-9 shrink-0 place-items-center rounded-xl bg-ai-soft text-ai'
                  : 'grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary'
              }
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">
                <span className="text-muted-foreground">{i + 1}.</span> {title}
              </span>
              <span className="text-xs text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
