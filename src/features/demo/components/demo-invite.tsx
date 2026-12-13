import { Molly } from '@/shared/components/molly/molly';

import { TryDemoButton } from './try-demo-button';

/** An invitation to click around the sandbox while a real practice waits for approval. */
export function DemoInvite() {
  return (
    <section
      aria-labelledby="demo-invite"
      className="grid items-center gap-5 rounded-3xl border-2 border-dashed border-primary/30 bg-accent/40 p-5 sm:grid-cols-[auto_1fr_auto] sm:p-8"
    >
      <Molly pose="wave" className="size-20 sm:size-24" />
      <div className="flex flex-col gap-1.5">
        <h2 id="demo-invite" className="text-lg font-semibold">
          Explore a sample practice
        </h2>
        <p className="text-sm text-muted-foreground">
          Click around a practice full of made-up patients, appointments and messages. It signs you
          out of this account; sign back in any time to check your request.
        </p>
      </div>
      <TryDemoButton label="Open the demo" className="sm:w-auto" />
    </section>
  );
}
