import { Building2, CalendarCheck, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';
import { Molly } from '@/shared/components/molly/molly';

const STEPS = [
  { icon: Building2, title: 'Tell us about your practice', text: 'Two minutes, no card needed.' },
  {
    icon: ShieldCheck,
    title: 'We check and approve it',
    text: 'Every practice is reviewed by a person.',
  },
  {
    icon: CalendarCheck,
    title: 'Set up and go',
    text: 'Your hours, team and treatments, then the diary is yours.',
  },
];

/** The dark panel beside the sign-up form: what joining looks like, and Molly at work. */
export function JoinPanel() {
  return (
    <section className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex xl:p-16">
      <Logo light className="relative" />
      <div className="relative">
        <div className="relative overflow-hidden rounded-3xl">
          <Image
            src="/images/book/hero.webp"
            alt=""
            width={1600}
            height={800}
            priority
            className="aspect-[16/9] w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-sidebar/80 via-transparent"
          />
        </div>
        <div className="absolute -bottom-8 left-6 flex max-w-xs animate-float items-start gap-3 rounded-2xl border border-white/15 bg-sidebar-active/90 p-3 pr-4 shadow-xl backdrop-blur">
          <Molly pose="point" still className="size-12 shrink-0" />
          <p className="text-sm text-white">
            “Mrs Clarke asked for Thursday at 10. It’s free. Shall I book it?”
            <span className="mt-1 block text-xs text-brand-highlight">
              AI suggested · you decide
            </span>
          </p>
        </div>
      </div>
      <div className="relative flex max-w-lg flex-col gap-6 pt-4">
        <h2 className="text-4xl leading-[1.15] font-bold tracking-tight text-white">
          Bring your practice to <span className="text-brand-highlight">{PRODUCT_NAME}.</span>
        </h2>
        <ol className="flex flex-col gap-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sidebar-active text-brand-highlight">
                <step.icon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-white">
                  {index + 1}. {step.title}
                </span>
                <span className="text-sm">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
