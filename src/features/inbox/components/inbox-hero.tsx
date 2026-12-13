import { Inbox, Siren, Sparkles } from 'lucide-react';

import { MollyStage } from '@/shared/components/molly/molly-stage';

import { HowItWorks } from './how-it-works';
import { partOfDay } from './part-of-day';

type Props = {
  waiting: number;
  urgent: number;
  aiLeft: number;
  practice: string;
  timeZone: string;
};

/** Says what this page is for, what is waiting, and how to use it, before anything else. */
export function InboxHero({ waiting, urgent, aiLeft, practice, timeZone }: Props) {
  const team = practice.replace(/\s+(Dental\s+)?(Practice|Clinic|Surgery)$/i, '');
  return (
    <section
      aria-labelledby="inbox-greeting"
      className="relative overflow-hidden rounded-3xl border bg-linear-to-br from-accent via-card to-ai-soft px-5 py-6 sm:px-8"
    >
      <div className="flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
        <MollyStage pose={waiting > 0 ? 'wave' : 'sleep'} className="size-36 shrink-0 sm:size-44" />
        <div className="flex flex-col gap-3">
          <h1
            id="inbox-greeting"
            className="animate-fade-up text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Good {partOfDay(new Date(), timeZone)}, {team} team
          </h1>
          <p className="max-w-xl animate-fade-up text-muted-foreground [animation-delay:100ms]">
            {waiting > 0
              ? 'Molly reads patient messages and suggests the next step, like a free appointment and a reply. Nothing is booked or sent until you accept.'
              : 'All caught up. Molly will have suggestions ready when a patient writes in.'}
          </p>
          <ul className="flex animate-fade-up flex-wrap justify-center gap-2 [animation-delay:200ms] md:justify-start">
            <li className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-sm">
              <Inbox className="size-4 text-primary" aria-hidden="true" />
              {waiting} {waiting === 1 ? 'message' : 'messages'} waiting
            </li>
            {urgent > 0 ? (
              <li className="inline-flex items-center gap-1.5 rounded-full bg-destructive-soft px-3 py-1 text-sm font-semibold text-destructive">
                <Siren className="size-4" aria-hidden="true" />
                {urgent} urgent
              </li>
            ) : null}
            <li className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-sm">
              <Sparkles className="size-4 text-ai" aria-hidden="true" />
              {aiLeft} AI suggestions left today
            </li>
          </ul>
        </div>
      </div>
      {waiting > 0 ? <HowItWorks /> : null}
    </section>
  );
}
