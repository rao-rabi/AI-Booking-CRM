import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from 'cn';

type Props = { icon: LucideIcon; className: string; delay: string; children: ReactNode };

/** A frosted label floating over the hero photo, bobbing out of step with its partner. */
export function GlassChip({ icon: Icon, className, delay, children }: Props) {
  return (
    <span
      style={{ animationDelay: delay }}
      className={cn(
        'absolute flex animate-float items-center gap-2 rounded-2xl border border-white/15 bg-sidebar/70 px-4 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-md',
        className,
      )}
    >
      <span className="grid size-7 place-items-center rounded-full bg-brand-highlight text-sidebar">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      {children}
    </span>
  );
}
