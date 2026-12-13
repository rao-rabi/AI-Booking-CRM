'use client';

import { Loader2, PlayCircle } from 'lucide-react';
import { useFormStatus } from 'react-dom';

import { cn } from 'cn';

import { tryDemoAction } from '../api/try-demo-action';

function Submit({ label, className }: { label: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/40 px-4 text-sm font-semibold text-primary transition-colors outline-none hover:border-primary hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70',
        className,
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <PlayCircle className="size-4" aria-hidden="true" />
      )}
      {pending ? 'Opening the demo practice…' : label}
    </button>
  );
}

/** Opens the sandbox practice: sample patients only, reset every night. */
export function TryDemoButton({
  label = 'Try the demo',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <form action={tryDemoAction}>
      <Submit label={label} className={className} />
    </form>
  );
}
