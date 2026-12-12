'use client';

import { Loader2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

import { createBookingAction } from '../api/booking-actions';
import type { BookingOptions } from '../data/booking-options';
import type { PatientOption } from '../data/patient-search';
import type { DaySchedule } from '../data/day-schedule';
import { useBookingMutation } from '../hooks/use-booking-mutation';
import { FormError } from './form-error';
import { PatientPicker } from './patient-picker';
import { SlotFields, type SlotValue } from './slot-fields';

type Props = {
  schedule: DaySchedule;
  today: string;
  options: BookingOptions;
  initialSlot: SlotValue;
  onClose: () => void;
};

/** Mounted fresh for each new booking, so the request key is new every time. */
export function NewBookingDialog({ schedule, today, options, initialSlot, onClose }: Props) {
  const [patient, setPatient] = useState<PatientOption | null>(null);
  const [serviceId, setServiceId] = useState(options.services[0]?.id ?? '');
  const [slot, setSlot] = useState(initialSlot);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const { pending, error, run } = useBookingMutation();
  const service = options.services.find((s) => s.id === serviceId);
  const ready = patient && serviceId && slot.staffId && slot.date && slot.time;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    run(
      () => createBookingAction({ customerId: patient?.id, serviceId, ...slot, idempotencyKey }),
      onClose,
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New appointment</DialogTitle>
          <DialogDescription>Free times are checked again when you save.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="patient">Patient</Label>
            <PatientPicker value={patient} onChange={setPatient} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="service">Treatment</Label>
            <Select
              value={serviceId}
              onValueChange={(id) => {
                setServiceId(id);
                // A longer treatment may no longer fit the chosen time.
                setSlot((current) => ({ ...current, time: '' }));
              }}
            >
              <SelectTrigger id="service" className="w-full">
                <SelectValue placeholder="Choose a treatment" />
              </SelectTrigger>
              <SelectContent>
                {options.services.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} · {s.durationMin} min
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <SlotFields
            schedule={schedule}
            today={today}
            service={service}
            value={slot}
            onChange={setSlot}
          />
          <FormError message={error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!ready || pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              Book appointment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
