import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

type Props = ComponentProps<typeof Input> & { id: string; label: string; icon: LucideIcon };

/** A labelled text field with an icon inside it, as on the sign-in and sign-up forms. */
export function IconField({ id, label, icon: Icon, className, ...input }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input id={id} className={`h-11 pl-9 ${className ?? ''}`} {...input} />
      </div>
    </div>
  );
}
