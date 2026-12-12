'use client';

import { Clock } from 'lucide-react';

import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { weekdayOf } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';
import { useNow } from '../hooks/use-now';
import { describeHours } from '../use-cases/describe-hours';
import { timeChoices } from '../use-cases/time-choices';
import { DateField } from './date-field';
import { NextFreeHint } from './next-free-hint';
import { TimeGrid } from './time-grid';

export type SlotValue = { staffId: string; date: string; time: string };

type Props = {
  schedule: DaySchedule;
  today: string;
  service: { id: string; durationMin: number; bufferMin: number } | undefined;
  value: SlotValue;
  onChange: (value: SlotValue) => void;
  excludeBookingId?: string;
};

/** Clinician, date and a time chosen from that clinician's real hours. */
export function SlotFields({ schedule, today, service, value, onChange, excludeBookingId }: Props) {
  const now = useNow();
  // A new clinician or day invalidates the chosen time.
  const set = (patch: Partial<SlotValue>) => onChange({ ...value, time: '', ...patch });
  const choices = service
    ? timeChoices(schedule, { ...value, service, now, excludeBookingId })
    : [];
  const bookable = choices.some((c) => c.state === 'free' || c.state === 'unchecked');
  const closed = (date: string) =>
    date < today || (schedule.openingHours[weekdayOf(date)] ?? []).length === 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="clinician">Clinician</Label>
          <Select value={value.staffId} onValueChange={(staffId) => set({ staffId })}>
            <SelectTrigger id="clinician" className="w-full">
              <SelectValue placeholder="Choose a clinician" />
            </SelectTrigger>
            <SelectContent>
              {schedule.staff.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="date">Date</Label>
          <DateField
            id="date"
            value={value.date}
            today={today}
            isDisabled={closed}
            onChange={(date) => set({ date })}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Time</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          {describeHours(schedule, value.staffId, value.date)}
        </p>
        {bookable ? (
          <TimeGrid
            choices={choices}
            value={value.time}
            onChange={(time) => onChange({ ...value, time })}
          />
        ) : service ? (
          <NextFreeHint
            staffId={value.staffId}
            serviceId={service.id}
            fromDate={value.date}
            onUse={(slot) => onChange({ ...value, ...slot })}
          />
        ) : null}
      </div>
    </div>
  );
}
