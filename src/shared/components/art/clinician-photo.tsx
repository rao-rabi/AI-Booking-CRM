import Image from 'next/image';

import { cn } from 'cn';

const initials = (name: string) =>
  name
    .replace(/^(Dr|Hygienist|Therapist)\s+/i, '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

type Props = { name: string; photo: string | null; className?: string };

/** A portrait, or a soft studio-style card with initials until the photo arrives. */
export function ClinicianPhoto({ name, photo, className }: Props) {
  return (
    <span className={cn('relative block overflow-hidden bg-sidebar', className)}>
      {photo ? (
        <Image
          src={photo}
          alt=""
          fill
          sizes="(min-width: 768px) 240px, 45vw"
          // Already shrunk to a small WebP on upload, and served with its own cache headers.
          unoptimized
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
