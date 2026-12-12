import { cn } from 'cn';

import { Molly } from './molly';
import type { MollyPose } from './molly-images';

/**
 * Molly on a small 3D stage: a breathing halo, an orbit ring tilted in perspective with a
 * sparkle travelling round it, and a shadow that shrinks as she floats up. CSS only.
 */
export function MollyStage({ pose = 'wave', className }: { pose?: MollyPose; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative grid size-44 place-items-center [perspective:600px]', className)}
    >
      <span className="absolute inset-4 animate-glow rounded-full bg-[radial-gradient(circle,var(--color-brand-highlight)_0%,var(--color-ai)_45%,transparent_70%)] opacity-35 blur-2xl" />
      <span className="absolute top-1/2 left-1/2 size-[88%] [transform:translate(-50%,-50%)_rotateX(72deg)] [transform-style:preserve-3d]">
        <span className="absolute inset-0 animate-orbit rounded-full border-2 border-ai/30">
          <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-brand-highlight shadow-[0_0_12px_var(--color-brand-highlight)]" />
        </span>
      </span>
      <Molly pose={pose} className="relative z-10 size-[72%]" />
      <span className="absolute bottom-2 h-3 w-1/2 animate-shadow rounded-full bg-foreground/15 blur-sm" />
    </div>
  );
}
