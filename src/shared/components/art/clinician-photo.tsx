import Image from 'next/image';

import { cn } from 'cn';

import { CLINICIAN_PHOTOS } from '@/shared/lib/art/practice-art';

const initials = (name: string) =>
  name
    .replace(/^(Dr|Hygienist|Therapist)\s+/i, '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

/** A portrait, or a soft studio-style card with initials until the photo arrives. */
export function ClinicianPhoto({ name, className }: { name: string; className?: string }) {
  const photo = CLINICIAN_PHOTOS[name];
  return (
    <span className={cn('relative block overflow-hidden bg-sidebar', className)}>
      {photo ? (
        <Image
          src={photo}
          alt=""
          fill
          sizes="(min-width: 768px) 240px, 45vw"
          className="object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--color-sidebar-active),var(--color-sidebar)_70%)]"
        >
          <span className="font-display text-5xl text-brand-highlight/90 italic">
            {initials(name)}
          </span>
        </span>
      )}
    </span>
  );
}
