import { CalendarCheck } from 'lucide-react';

import { CopyLink } from '@/shared/components/copy-link';
import { Card } from '@/shared/components/ui/card';

/** Puts the practice's booking address where the team sees it every day. */
export function BookingLinkPanel({ url }: { url: string }) {
  return (
    <Card className="gap-3 p-4 md:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
          <CalendarCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-semibold">Your booking link</h3>
          <p className="text-sm text-muted-foreground">
            Patients book online here. Add it to your website, Google profile and social media.
          </p>
        </div>
      </div>
      <CopyLink url={url} label="Booking link" />
    </Card>
  );
}
