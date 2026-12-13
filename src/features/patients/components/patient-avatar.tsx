import { cn } from 'cn';

import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';

// Brand tints only: status colours and the AI violet keep their meanings.
const TINTS = [
  'bg-accent text-primary',
  'bg-sidebar text-brand-highlight',
  'bg-primary text-primary-foreground',
  'bg-muted text-foreground',
];

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''}`.toUpperCase();
};

// The same patient always gets the same tint, on every page and every visit.
const tintOf = (id: string) =>
  TINTS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % TINTS.length];

export function PatientAvatar({
  id,
  name,
  className,
}: {
  id: string;
  name: string;
  className?: string;
}) {
  return (
    <Avatar aria-hidden="true" className={cn('size-10', className)}>
      <AvatarFallback className={cn('text-sm font-semibold', tintOf(id))}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
