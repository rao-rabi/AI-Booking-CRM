import { ArrowRight, CalendarCheck, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

import { HERO_IMAGE } from '@/shared/lib/art/practice-art';
import type { PublicPractice } from '../data/public-practice-repo';
import { ClinicianPhoto } from '@/shared/components/art/clinician-photo';
import { GlassChip } from './glass-chip';

/** A calm photo, the promise in one line, and the way in. Real facts only: no invented ratings. */
export function Hero({ practice }: { practice: PublicPractice }) {
  return (
    <header className="relative isolate overflow-hidden bg-sidebar text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <span className="absolute -top-32 -left-24 size-96 animate-drift rounded-full bg-primary/40 blur-3xl" />
        <span className="absolute right-0 bottom-0 size-80 animate-drift rounded-full bg-brand-highlight/20 blur-3xl [animation-delay:-6s]" />
      </div>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-28 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-36">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-brand-highlight lg:col-span-2">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg bg-brand-highlight/15 font-display text-lg italic"
          >
            {practice.name[0]}
          </span>
          {practice.name}
        </p>
        <div className="flex flex-col gap-6">
          <h1 className="animate-fade-up text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            Book your visit{' '}
            <span className="font-display font-medium text-brand-highlight italic">
              in under a minute
            </span>
          </h1>
          <p className="max-w-md animate-fade-up text-base text-sidebar-foreground [animation-delay:120ms] sm:text-lg">
            Choose a treatment, a clinician and a time that suits you. We check the diary live and
            email you to confirm.
          </p>
          <div className="flex animate-fade-up flex-wrap items-center gap-5 [animation-delay:240ms]">
            <a
              href="#book"
              className="group inline-flex h-12 items-center gap-3 rounded-full bg-brand-highlight pr-6 pl-2 font-semibold text-sidebar shadow-[0_10px_30px_-10px_var(--color-brand-highlight)] transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-brand-highlight/40"
            >
              <span className="grid size-9 place-items-center rounded-full bg-sidebar text-brand-highlight transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
              Book an appointment
            </a>
            <div className="flex items-center gap-3">
              <span className="flex -space-x-3" aria-hidden="true">
                {practice.clinicians.slice(0, 3).map((clinician) => (
                  <ClinicianPhoto
                    key={clinician.id}
                    name={clinician.name}
                    photo={clinician.photo}
                    className="size-10 rounded-full ring-2 ring-sidebar"
                  />
                ))}
              </span>
              <span className="text-sm text-sidebar-foreground">
                {practice.clinicians.length} GDC-registered clinicians
              </span>
            </div>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md animate-pop [animation-delay:200ms] [perspective:1200px] lg:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-white/10 transition-transform duration-700 lg:[transform:rotateY(-10deg)_rotateX(4deg)] lg:hover:[transform:rotateY(-4deg)_rotateX(2deg)]">
            {HERO_IMAGE ? (
              <Image
                src={HERO_IMAGE}
                alt="A smiling patient in a bright dental surgery"
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover object-[35%_center]"
              />
            ) : (
              <span className="absolute inset-0 bg-linear-to-br from-sidebar-active to-primary" />
            )}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-sidebar/60 via-transparent to-transparent"
            />
          </div>
          <GlassChip icon={CalendarCheck} className="-bottom-5 left-2 sm:-left-6" delay="0s">
            Times checked live
          </GlassChip>
          <GlassChip icon={ShieldCheck} className="-top-4 right-2 sm:-right-4" delay="-2.5s">
            NHS and private patients
          </GlassChip>
        </div>
      </div>
    </header>
  );
}
