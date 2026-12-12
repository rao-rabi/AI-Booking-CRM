'use client';

import { CalendarClock, Clock, Stethoscope, UserRound } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { ukDate } from '@/shared/lib/time/format';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import type { BookingOptions } from '../data/booking-options';
import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { useNow } from '../hooks/use-now';
import { BookingActions } from './booking-actions';
import { BookingStatusBadge } from './booking-status';
import { MoveBookingForm } from './move-booking-form';

type Props = {
  booking: DayBooking;
  schedule: DaySchedule;
  today: string;
  options: BookingOptions;
  onClose: () => void;
};

const MOVABLE = new Set(['pending', 'confirmed']);

export function BookingDetailsDialog({ booking, schedule, today, options, onClose }: Props) {
  const now = useNow();
  const clinician = schedule.staff.find((s) => s.id === booking.staffId);
  const time = (at: Date) => clockTime(minuteOfDay(at, schedule.timeZone));
  const rows = [
    { icon: UserRound, label: 'Patient', value: booking.patientName },
    { icon: Stethoscope, label: 'Treatment', value: booking.serviceName },
    { icon: CalendarClock, label: 'Clinician', value: clinician?.name ?? 'Unknown' },
    {
      icon: Clock,
      label: 'When',
      value: `${ukDate(localDate(booking.startsAt, schedule.timeZone))}, ${time(booking.startsAt)} – ${time(booking.endsAt)}`,
    },
  ];
  const canMove = MOVABLE.has(booking.status) && booking.startsAt > now;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>{booking.patientName}</DialogTitle>
            <BookingStatusBadge status={booking.status} />
          </div>
          <DialogDescription>Appointment details</DialogDescription>
        </DialogHeader>
        <dl className="grid gap-3 rounded-lg border bg-background p-4 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <row.icon className="size-4 text-muted-foreground" aria-hidden="true" />
              <dt className="w-24 text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 truncate font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>
        {canMove ? (
          <MoveBookingForm
            booking={booking}
            schedule={schedule}
            today={today}
            options={options}
            onDone={onClose}
          />
        ) : null}
        <BookingActions booking={booking} now={now} onDone={onClose} />
      </DialogContent>
    </Dialog>
  );
}
