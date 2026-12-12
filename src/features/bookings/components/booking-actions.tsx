'use client';

import { Ban, CheckCircle2, UserX } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';

import { cancelBookingAction, recordAttendanceAction } from '../api/booking-actions';
import type { DayBooking } from '../data/day-schedule';
import { useBookingMutation } from '../hooks/use-booking-mutation';
import { FormError } from './form-error';

type Props = { booking: DayBooking; now: Date; onDone: () => void };

const CANCELLABLE = new Set(['pending', 'confirmed']);
const RECORDABLE = new Set(['confirmed', 'completed', 'no_show']);

/** Attendance once an appointment has started; cancelling asks twice. */
export function BookingActions({ booking, now, onDone }: Props) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { pending, error, run } = useBookingMutation();
  const started = booking.startsAt <= now;
  const record = (outcome: 'completed' | 'no_show') =>
    run(() => recordAttendanceAction({ bookingId: booking.id, outcome }), onDone);

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <FormError message={error} />
      <div className="flex flex-wrap gap-2">
        {started && RECORDABLE.has(booking.status) ? (
          <>
            <Button
              variant="outline"
              disabled={pending || booking.status === 'completed'}
              onClick={() => record('completed')}
            >
              <CheckCircle2 aria-hidden="true" /> Attended
            </Button>
            <Button
              variant="outline"
              disabled={pending || booking.status === 'no_show'}
              onClick={() => record('no_show')}
            >
              <UserX aria-hidden="true" /> Failed to attend
            </Button>
          </>
        ) : null}
        {CANCELLABLE.has(booking.status) && !started ? (
          <Button
            variant={confirmCancel ? 'destructive' : 'ghost'}
            disabled={pending}
            className="sm:ml-auto"
            onClick={() =>
              confirmCancel
                ? run(() => cancelBookingAction({ bookingId: booking.id }), onDone)
                : setConfirmCancel(true)
            }
          >
            <Ban aria-hidden="true" />
            {confirmCancel ? 'Yes, cancel appointment' : 'Cancel appointment'}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
