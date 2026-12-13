import type { WeeklyHours } from '@/shared/lib/db/schema/columns';
import { WEEKDAY_NAMES, WEEKDAYS } from '@/shared/lib/time/weekly-hours';

const TIME_INPUT =
  'h-10 w-full min-w-0 rounded-md border border-input bg-transparent px-2 text-sm sm:px-3 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60';

type Props = {
  legend: string;
  hours?: WeeklyHours;
  /** Words for the two times, such as "opens" and "closes". */
  labels: { start: string; end: string };
  disabled?: boolean;
};

/** A start and end time per weekday; a day left blank is a day off. Posts `monOpens`, `monCloses`… */
export function WeeklyHoursFields({ legend, hours, labels, disabled = false }: Props) {
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {WEEKDAYS.map((day) => {
        const shift = hours?.[day]?.[0];
        return (
          <div
            key={day}
            className="grid grid-cols-[2.5rem_1fr_1fr] items-center gap-2 sm:grid-cols-[6rem_1fr_1fr]"
          >
            <span className="text-sm">
              <span className="sm:hidden" aria-hidden="true">
                {WEEKDAY_NAMES[day].slice(0, 3)}
              </span>
              <span className="max-sm:sr-only">{WEEKDAY_NAMES[day]}</span>
            </span>
            <input
              type="time"
              name={`${day}Opens`}
              aria-label={`${WEEKDAY_NAMES[day]} ${labels.start}`}
              defaultValue={shift?.opens ?? ''}
              className={TIME_INPUT}
            />
            <input
              type="time"
              name={`${day}Closes`}
              aria-label={`${WEEKDAY_NAMES[day]} ${labels.end}`}
              defaultValue={shift?.closes ?? ''}
              className={TIME_INPUT}
            />
          </div>
        );
      })}
    </fieldset>
  );
}
