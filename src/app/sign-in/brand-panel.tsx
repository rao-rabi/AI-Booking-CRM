import { CalendarCheck, LockKeyhole, Sparkles } from 'lucide-react';

import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';

import { ProposalPreview } from './proposal-preview';

const HIGHLIGHTS = [
  { icon: Sparkles, text: 'Messages become bookings you approve in one click' },
  { icon: CalendarCheck, text: 'Double bookings blocked right down to the database' },
  { icon: LockKeyhole, text: 'Medical records isolated per practice and audit-logged' },
];

export function BrandPanel() {
  return (
    <section className="relative hidden flex-col justify-between gap-12 overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex xl:p-16">
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-sidebar-active"
      />
      <Logo light className="relative" />
      <div className="relative flex max-w-lg flex-col gap-10">
        <h2 className="text-4xl leading-[1.15] font-bold tracking-tight text-white xl:text-5xl">
          Your front desk, <span className="text-brand-highlight">running itself.</span>
        </h2>
        <ProposalPreview />
        <ul className="flex flex-col gap-3">
          {HIGHLIGHTS.map((item) => (
            <li key={item.text} className="flex items-center gap-3 text-sm">
              <item.icon className="size-4.5 shrink-0 text-brand-highlight" aria-hidden="true" />
              {item.text}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-sm text-sidebar-muted">
        © {new Date().getFullYear()} {PRODUCT_NAME} · Made for UK dental practices
      </p>
    </section>
  );
}
