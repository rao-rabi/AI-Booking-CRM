'use client';

import { Loader2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import { moveBookingAction } from '../api/booking-actions';
import type { BookingOptions } from '../data/booking-options';
import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { useBookingMutation } from '../hooks/use-booking-mutation';
import { useNow } from '../hooks/use-now';
import { suggestTimes } from '../use-cases/suggest-times';
import { FormError } from './form-error';
import { SlotFields } from './slot-fields';

type Props = {
  booking: DayBooking;
  schedule: DaySchedule;
  options: BookingOptions;
  onDone: () => void;
};

/** The keyboard and touch way to reschedule; on desktop the card can also be dragged. */
export function MoveBookingForm({ booking, schedule, options, onDone }: Props) {
  const [slot, setSlot] = useState({
    staffId: booking.staffId,
    date: schedule.date,
    time: clockTime(minuteOfDay(booking.startsAt, schedule.timeZone)),
  });
  const { pending, error, run } = useBookingMutation();
  const now = useNow();
  const service = options.services.find((s) => s.id === booking.serviceId);
  const suggestions = service
    ? suggestTimes(schedule, { ...slot, service, now, excludeBookingId: booking.id })
    : [];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    run(() => moveBookingAction({ bookingId: booking.id, ...slot }), onDone);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 border-t pt-4">
      <h3 className="text-sm font-semibold">Reschedule</h3>
      <SlotFields
        staff={schedule.staff}
        value={slot}
        onChange={setSlot}
        suggestions={suggestions}
      />
      <FormError message={error} />
      <Button type="submit" disabled={pending} className="self-end">
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Save new time
      </Button>
    </form>
  );
}
