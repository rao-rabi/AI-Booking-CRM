import { MailCheck } from 'lucide-react';

import { Molly } from '@/shared/components/molly/molly';

type Props = { emailSent: boolean; demoConfirmPath: string | null };

/** The time is held; the email link is the last step. */
export function DoneStep({ emailSent, demoConfirmPath }: Props) {
  return (
    <div className="flex animate-pop flex-col items-center gap-4 py-6 text-center">
      <Molly pose="wave" className="size-40" />
      <h2 className="text-2xl font-semibold">
        Nearly there.{' '}
        <span className="font-display font-medium text-primary italic">Check your email</span>
      </h2>
      <p className="max-w-md text-muted-foreground">
        {emailSent
          ? 'We have sent you a link. Open it within 15 minutes to confirm your appointment.'
          : "We're holding your time for 15 minutes. If no email arrives, please call the practice."}
      </p>
      {demoConfirmPath ? (
        <a
          href={demoConfirmPath}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-dashed border-primary px-5 font-medium text-primary hover:bg-accent"
        >
          <MailCheck className="size-4" aria-hidden="true" />
          Demo: open the confirmation link
        </a>
      ) : null}
    </div>
  );
}
