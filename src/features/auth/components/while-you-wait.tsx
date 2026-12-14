'use client';

import { PRODUCT_NAME } from '@/shared/lib/brand';
import { CalendarDays, MessagesSquare, UserRound } from 'lucide-react';
import { useState } from 'react';

import { cn } from 'cn';

import { Molly } from '@/shared/components/molly/molly';
import type { MollyPose } from '@/shared/components/molly/molly-images';

const TOUR = [
  {
    id: 'inbox',
    icon: MessagesSquare,
    label: 'Inbox',
    pose: 'think',
    title: 'Molly reads, you decide',
    text: 'Patients message the practice. Molly suggests a booking and a reply; nothing happens until someone on your team accepts it.',
  },
  {
    id: 'diary',
    icon: CalendarDays,
    label: 'Diary',
    pose: 'point',
    title: 'No double bookings, ever',
    text: 'Opening hours, clinicians and clean-up time are checked in code and again by the database, so a slot can only be booked once.',
  },
  {
    id: 'patients',
    icon: UserRound,
    label: 'Patients',
    pose: 'celebrate',
    title: 'The whole story, safely kept',
    text: 'Recalls, missed appointments, medical history and a tooth chart in Palmer notation. Every opening of a record is logged.',
  },
] satisfies {
  id: string;
  icon: unknown;
  label: string;
  pose: MollyPose;
  title: string;
  text: string;
}[];

/** A short tour of the product, to explore while the practice is being reviewed. */
export function WhileYouWait() {
  const [current, setCurrent] = useState(TOUR[0]!.id);
  const stop = TOUR.find((item) => item.id === current) ?? TOUR[0]!;
  return (
    <div className="grid gap-5 md:grid-cols-[14rem_1fr] md:items-center">
      <div
        role="group"
        aria-label={`${PRODUCT_NAME} at a glance`}
        className="flex gap-2 md:flex-col"
      >
        {TOUR.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === current}
            onClick={() => setCurrent(item.id)}
            className={cn(
              'flex h-11 flex-1 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring md:flex-none',
              item.id === current
                ? 'border-primary bg-accent text-primary'
                : 'bg-card text-muted-foreground',
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>
      <div
        aria-live="polite"
        key={stop.id}
        className="flex animate-rise flex-col items-center gap-4 rounded-2xl bg-accent/60 p-5 text-center sm:flex-row sm:gap-5 sm:text-left"
      >
        <Molly pose={stop.pose} className="size-24 shrink-0 sm:size-28" />
        <div>
          <h3 className="font-semibold">{stop.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{stop.text}</p>
        </div>
      </div>
    </div>
  );
}
