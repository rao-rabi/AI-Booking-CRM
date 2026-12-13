import { cn } from 'cn';

import type { Strength } from '../data/password-strength';

const FILLS = ['bg-border', 'bg-warning', 'bg-primary', 'bg-success'];

/** Three bars that fill as the password grows stronger, with words so colour isn't the only cue. */
export function StrengthMeter({ id, strength }: { id: string; strength: Strength }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span key={bar} className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
            <span
              className={cn(
                'block h-full origin-left rounded-full transition-transform duration-300',
                FILLS[strength.score],
                strength.score >= bar ? 'scale-x-100' : 'scale-x-0',
              )}
            />
          </span>
        ))}
      </div>
      <p id={id} className="w-44 text-right text-xs text-muted-foreground" aria-live="polite">
        {strength.label}
      </p>
    </div>
  );
}
