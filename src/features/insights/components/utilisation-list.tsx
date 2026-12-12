import type { Utilisation } from '../use-cases/build-dashboard';

const hours = (minutes: number) => `${Math.round(minutes / 6) / 10}h`;

/** Booked time against the hours each clinician works, one meter per person. */
export function UtilisationList({ people }: { people: Utilisation[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {people.map((person) => (
        <li key={person.id} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-sm">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: person.colour }}
            />
            <span className="min-w-0 flex-1 truncate font-medium">{person.name}</span>
            <span className="font-semibold tabular-nums">{person.rate}%</span>
          </div>
          <div
            role="meter"
            aria-label={`${person.name} booked`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={person.rate}
            aria-valuetext={`${person.rate}% booked: ${hours(person.bookedMin)} of ${hours(person.availableMin)}`}
            className="h-2 overflow-hidden rounded-full bg-muted"
            title={`${hours(person.bookedMin)} booked of ${hours(person.availableMin)}`}
          >
            <div
              className="h-full origin-left rounded-full bg-primary motion-safe:animate-grow"
              style={{ width: `${person.rate}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {hours(person.bookedMin)} booked of {hours(person.availableMin)} working
          </span>
        </li>
      ))}
    </ul>
  );
}
