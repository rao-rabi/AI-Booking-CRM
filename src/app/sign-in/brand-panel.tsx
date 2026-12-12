import { CalendarCheck, ShieldCheck, Sparkles } from 'lucide-react';

import { Logo, PRODUCT_NAME } from '@/shared/components/brand/logo';

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'An AI inbox that books for you',
    text: 'Messages become proposed appointments, ready for one-click approval.',
  },
  {
    icon: CalendarCheck,
    title: 'Scheduling without double bookings',
    text: 'Live availability across every chair, enforced down to the database.',
  },
  {
    icon: ShieldCheck,
    title: 'Security built in',
    text: 'Isolated practice data, brute-force protection and a full audit trail.',
  },
];

const PREVIEW = [
  {
    initials: 'SM',
    name: 'Sarah Mitchell',
    detail: 'Check-up · Dr Hughes',
    time: '09:00',
    status: 'Confirmed',
  },
  {
    initials: 'JO',
    name: 'James Okafor',
    detail: 'Filling · Dr Patel',
    time: '10:15',
    status: 'Confirmed',
  },
  {
    initials: 'EC',
    name: 'Emily Clarke',
    detail: 'Scale and polish · Chloe',
    time: '11:30',
    status: 'AI suggested',
  },
];

export function BrandPanel() {
  return (
    <section className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-32 size-96 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 -left-24 size-96 rounded-full bg-white/5"
      />
      <Logo light className="relative" />
      <div className="relative flex max-w-md flex-col gap-10">
        <div>
          <h2 className="text-4xl leading-tight font-semibold tracking-tight">
            The AI front desk for modern dental practices.
          </h2>
          <p className="mt-4 text-white/75">
            Appointments, patients and messages in one calm place, with the busywork done for you.
          </p>
        </div>
        <ul className="flex flex-col gap-5">
          {HIGHLIGHTS.map((item) => (
            <li key={item.title} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/15">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-medium">{item.title}</span>
                <span className="block text-sm text-white/70">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="rounded-xl bg-white p-4 text-foreground shadow-2xl">
          <p className="mb-3 text-sm font-semibold">Today</p>
          <ul className="flex flex-col divide-y">
            {PREVIEW.map((row) => (
              <li key={row.name} className="flex items-center gap-3 py-2.5">
                <span className="grid size-8 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                  {row.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{row.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{row.detail}</span>
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">{row.time}</span>
                <span
                  className={
                    row.status === 'AI suggested'
                      ? 'rounded-full bg-ai-soft px-2 py-0.5 text-xs font-medium text-ai'
                      : 'rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success'
                  }
                >
                  {row.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="relative text-sm text-white/60">
        © {new Date().getFullYear()} {PRODUCT_NAME}
      </p>
    </section>
  );
}
