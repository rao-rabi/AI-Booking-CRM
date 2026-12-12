'use client';

import { Loader2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import { moveBookingAction } from '../api/booking-actions';
import type { BookingOptions } from '../data/booking-options';
import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { useBookingMutation } from '../hooks/use-booking-mutation';
import { FormError } from './form-error';
import { SlotFields } from './slot-fields';

type Props = {
  booking: DayBooking;
  schedule: DaySchedule;
  today: string;
  options: BookingOptions;
  onDone: () => void;
};

/** The keyboard and touch way to reschedule; on desktop the card can also be dragged. */
export function MoveBookingForm({ booking, schedule, today, options, onDone }: Props) {
  const [slot, setSlot] = useState({
    staffId: booking.staffId,
    date: localDate(booking.startsAt, schedule.timeZone),
    time: clockTime(minuteOfDay(booking.startsAt, schedule.timeZone)),
  });
  const { pending, error, run } = useBookingMutation();
  const service = options.services.find((s) => s.id === booking.serviceId);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    run(() => moveBookingAction({ bookingId: booking.id, ...slot }), onDone);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 border-t pt-4">
      <h3 className="text-sm font-semibold">Reschedule</h3>
      <SlotFields
        schedule={schedule}
        today={today}
        service={service}
        value={slot}
        onChange={setSlot}
        excludeBookingId={booking.id}
      />
      <FormError message={error} />
      <Button type="submit" disabled={pending || !slot.time} className="self-end">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Save new time
      </Button>
    </form>
  );
}
