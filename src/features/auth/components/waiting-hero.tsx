import type { ReactNode } from 'react';

import { MollyStage } from '@/shared/components/molly/molly-stage';
import type { MollyPose } from '@/shared/components/molly/molly-images';

type Props = { eyebrow: string; title: string; pose: MollyPose; children: ReactNode };

/** The dark band at the top of the waiting page, with Molly on her stage. */
export function WaitingHero({ eyebrow, title, pose, children }: Props) {
  return (
    <section className="relative flex animate-rise flex-col-reverse items-center gap-6 overflow-hidden rounded-3xl bg-sidebar p-6 text-sidebar-foreground sm:p-10 md:flex-row md:justify-between">
      <span
        aria-hidden="true"
        className="absolute -top-20 -left-20 size-72 rounded-full border-[36px] border-sidebar-active"
      />
      <span
        aria-hidden="true"
        className="absolute right-1/3 bottom-6 hidden size-2 animate-twinkle rounded-full bg-brand-highlight md:block"
      />
      <span
        aria-hidden="true"
        className="absolute top-8 right-1/4 hidden size-1.5 animate-twinkle rounded-full bg-brand-highlight [animation-delay:600ms] md:block"
      />
      <div className="relative flex max-w-xl flex-col gap-3 text-center md:text-left">
        <p className="text-xs font-semibold tracking-widest text-brand-highlight uppercase">
          {eyebrow}
        </p>
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        <div className="text-sm sm:text-base">{children}</div>
      </div>
      <MollyStage pose={pose} className="relative size-40 shrink-0 sm:size-52" />
    </section>
  );
}
