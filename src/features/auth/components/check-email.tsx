import { Molly } from '@/shared/components/molly/molly';

/** After signing up, when the address must be confirmed before anything else. */
export function CheckEmail({ email }: { email: string }) {
  return (
    <div role="status" className="flex animate-rise flex-col items-center gap-4 text-center">
      <Molly pose="wave" className="size-32" />
      <h2 className="text-2xl font-bold tracking-tight">Check your inbox</h2>
      <p className="text-sm text-muted-foreground">
        If {email ? <strong className="text-foreground">{email}</strong> : 'that address'} can be
        used, we’ve sent a link to confirm it. Open it on this device to see where your request is
        up to.
      </p>
      <p className="text-xs text-muted-foreground">
        Nothing after a few minutes? Look in junk, or{' '}
        {/* A full reload, so the form starts fresh rather than showing this again. */}
        <a href="/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
          try again
        </a>
        .
      </p>
    </div>
  );
}
