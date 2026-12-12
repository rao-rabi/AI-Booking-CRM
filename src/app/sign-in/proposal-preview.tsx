import { Check, MessageCircle, Sparkles, X } from 'lucide-react';

/** A static picture of the product's core loop: a message in, an AI proposal out. */
export function ProposalPreview() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="max-w-xs self-start rounded-2xl rounded-bl-sm bg-sidebar-active p-4 text-sm">
        <p className="mb-1 flex items-center gap-1.5 text-xs text-sidebar-muted">
          <MessageCircle className="size-3.5" /> Sarah Mitchell · WhatsApp
        </p>
        <p className="text-white">
          Hi, could I move my check-up to Thursday morning? Anytime before 11 works.
        </p>
      </div>
      <div className="ml-auto w-full max-w-sm rounded-2xl bg-card p-4 text-foreground shadow-2xl">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-md bg-ai-soft px-2 py-1 text-xs font-semibold text-ai">
          <Sparkles className="size-3.5" /> AI suggested
        </p>
        <p className="text-sm font-semibold">Move check-up to Thu 09:30</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Dr Hughes · 30 min · slot is free, no clashes
        </p>
        <div className="mt-4 flex gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
            <Check className="size-3.5" /> Accept
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            <X className="size-3.5" /> Discard
          </span>
        </div>
      </div>
    </div>
  );
}
