import { Clock3, UsersRound } from 'lucide-react';
import Image from 'next/image';

const ICONS = ['check-up', 'whitening', 'implant'];

/** What a new owner sets up first, so the wait is time to get ready. */
export function FirstSteps() {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      <Step icon={<Clock3 className="size-5" aria-hidden="true" />} title="Opening hours">
        Mon to Fri, 9 to 5:30 to start. Change them in a minute.
      </Step>
      <Step icon={<UsersRound className="size-5" aria-hidden="true" />} title="Your team">
        Dentists, hygienists and therapists, with their GDC numbers.
      </Step>
      <Step
        icon={
          <span className="flex -space-x-3">
            {ICONS.map((name) => (
              <Image
                key={name}
                src={`/images/treatments/${name}.webp`}
                alt=""
                width={40}
                height={40}
                className="size-9 rounded-full bg-card p-1 ring-2 ring-card transition-transform group-hover:-translate-y-1"
              />
            ))}
          </span>
        }
        title="Treatments and fees"
      >
        Check-ups to implants, private prices and your NHS band charges.
      </Step>
    </ul>
  );
}

function Step({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="group flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-transform duration-200 hover:-translate-y-0.5">
      <span className="grid h-10 w-fit min-w-10 place-items-center rounded-xl bg-accent px-1 text-primary">
        {icon}
      </span>
      <span className="font-semibold">{title}</span>
      <span className="text-sm text-muted-foreground">{children}</span>
    </li>
  );
}
