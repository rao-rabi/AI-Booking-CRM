import { Ambulance, Activity, Search, Sparkles, Sun, Syringe, type LucideIcon } from 'lucide-react';
import Image from 'next/image';

import { cn } from 'cn';

import { TREATMENT_ICONS, treatmentArt, type TreatmentArt } from '@/shared/lib/art/practice-art';

const STAND_INS: Record<TreatmentArt, LucideIcon> = {
  'check-up': Search,
  hygiene: Sparkles,
  filling: Syringe,
  whitening: Sun,
  emergency: Ambulance,
  'root-canal': Activity,
};

/** The 3D icon for a treatment, or a glossy tile with a line icon until the art arrives. */
export function TreatmentIcon({ name, className }: { name: string; className?: string }) {
  const art = treatmentArt(name);
  const image = TREATMENT_ICONS[art];
  if (image) {
    return (
      <Image
        src={image}
        alt=""
        width={96}
        height={96}
        className={cn('object-contain', className)}
      />
    );
  }
  const Icon = STAND_INS[art];
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid place-items-center rounded-2xl bg-linear-to-br from-brand-highlight to-primary text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.5),inset_0_-6px_12px_rgb(0_0_0/0.18),0_10px_20px_-8px_var(--color-primary)]',
        className,
      )}
    >
      <Icon className="size-1/2 drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)]" strokeWidth={2.2} />
    </span>
  );
}
