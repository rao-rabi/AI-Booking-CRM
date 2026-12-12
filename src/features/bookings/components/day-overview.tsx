import { CalendarCheck, CalendarClock, Hourglass, MessagesSquare, UserX } from 'lucide-react';
import Link from 'next/link';

import { Card } from '@/shared/components/ui/card';
import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';
import type { DaySummary } from '../use-cases/summarise-day';
import { BookingStatusBadge } from './booking-status';

type Props = { summary: DaySummary; schedule: DaySchedule; waitingMessages: number };

export function DayOverview({ summary, schedule, waitingMessages }: Props) {
  const stats = [
    { label: 'Appointments today', value: summary.total, icon: CalendarCheck, href: '/schedule' },
    { label: 'Still to come', value: summary.upcoming, icon: CalendarClock, href: '/schedule' },
    { label: 'Awaiting confirmation', value: summary.pending, icon: Hourglass, href: '/schedule' },
    { label: 'Waiting in AI Inbox', value: waitingMessages, icon: MessagesSquare, href: '/inbox' },
  ];
  const clinician = (id: string) => schedule.staff.find((s) => s.id === id);

  return (
    <div className="flex flex-col gap-6">
      <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link
              href={stat.href}
              className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 transition-colors outline-none hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 md:p-5"
            >
              <stat.icon className="size-5 text-primary" aria-hidden="true" />
              <span className="text-2xl font-bold tabular-nums md:text-3xl">{stat.value}</span>
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Card className="gap-0 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3 md:px-5">
          <h3 className="font-semibold">Up next</h3>
          {summary.missed > 0 ? (
            <span className="flex items-center gap-1.5 text-sm text-destructive">
              <UserX className="size-4" aria-hidden="true" /> {summary.missed} FTA today
            </span>
          ) : null}
        </div>
        {summary.next.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground md:px-5">
            No more appointments today.
          </p>
        ) : (
          <ul className="divide-y">
            {summary.next.map((booking) => (
              <li key={booking.id} className="flex items-center gap-3 px-4 py-3 md:px-5">
                <span className="w-12 font-semibold tabular-nums">
                  {clockTime(minuteOfDay(booking.startsAt, schedule.timeZone))}
                </span>
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: clinician(booking.staffId)?.colour }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{booking.patientName}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {booking.serviceName} · {clinician(booking.staffId)?.name}
                  </span>
                </span>
                <BookingStatusBadge status={booking.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
