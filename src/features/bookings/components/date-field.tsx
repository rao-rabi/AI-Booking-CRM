'use client';

import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';

import { MonthCalendar } from './month-calendar';

type Props = {
  id: string;
  value: string;
  today: string;
  onChange: (date: string) => void;
  isDisabled: (date: string) => boolean;
};

/** "Sat 12 Dec 2026", the way UK practices write dates, whatever the browser's language. */
export const ukDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(',', '');

export function DateField({ id, value, today, onChange, isDisabled }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} variant="outline" className="w-full justify-start font-normal">
          <CalendarDays className="text-muted-foreground" aria-hidden="true" />
          {ukDate(value)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <MonthCalendar
          selected={value}
          today={today}
          isDisabled={isDisabled}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
