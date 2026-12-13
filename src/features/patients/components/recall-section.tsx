import type { RecallRow } from '../data/recall-repo';
import { RecallCard } from './recall-card';

type Props = {
  id: string;
  title: string;
  hint: string;
  recalls: RecallRow[];
  now: Date;
  timeZone: string;
};

/** One urgency band of the recall list; hidden when nobody is in it. */
export function RecallSection({ id, title, hint, recalls, now, timeZone }: Props) {
  if (recalls.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex scroll-mt-20 flex-col gap-3">
      <header className="flex items-baseline justify-between gap-3">
        <h2 id={id} className="text-lg font-semibold">
          {title} <span className="text-muted-foreground">({recalls.length})</span>
        </h2>
        <p className="hidden text-sm text-muted-foreground sm:block">{hint}</p>
      </header>
      <ul className="flex flex-col gap-2">
        {recalls.map((recall) => (
          <RecallCard key={recall.id} recall={recall} now={now} timeZone={timeZone} />
        ))}
      </ul>
    </section>
  );
}
