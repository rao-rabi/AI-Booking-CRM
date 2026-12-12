import type { ReactNode } from 'react';

import { cn } from 'cn';

import { Card } from '@/shared/components/ui/card';

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** One titled section of the Overview. */
export function Panel({ title, description, action, className, children }: Props) {
  return (
    <Card className={cn('gap-4 p-4 md:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{title}</h3>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}
