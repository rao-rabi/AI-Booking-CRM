'use client';

import { cn } from 'cn';

import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

import type { DayStaff } from '../data/day-schedule';

export type SlotValue = { staffId: string; date: string; time: string };

type Props = {
  staff: DayStaff[];
  value: SlotValue;
  onChange: (value: SlotValue) => void;
  suggestions: string[];
};

/** Clinician, date and time, with free times for the chosen clinician as one-tap chips. */
export function SlotFields({ staff, value, onChange, suggestions }: Props) {
  const set = (patch: Partial<SlotValue>) => onChange({ ...value, ...patch });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="clinician">Clinician</Label>
        <Select value={value.staffId} onValueChange={(staffId) => set({ staffId })}>
          <SelectTrigger id="clinician" className="w-full">
            <SelectValue placeholder="Choose a clinician" />
          </SelectTrigger>
          <SelectContent>
            {staff.map((member) => (
              <SelectItem key={member.id} value={member.id}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={value.date}
            onChange={(e) => set({ date: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="time">Time</Label>
          <Input
            id="time"
            type="time"
            step={900}
            value={value.time}
            onChange={(e) => set({ time: e.target.value })}
          />
        </div>
      </div>
      {suggestions.length > 0 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm text-muted-foreground">Free times</legend>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((time) => (
              <button
                key={time}
                type="button"
                aria-pressed={time === value.time}
                onClick={() => set({ time })}
                className={cn(
                  'h-9 rounded-md border px-3 text-sm tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  time === value.time
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'hover:bg-muted',
                )}
              >
                {time}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}
    </div>
  );
}
