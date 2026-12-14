import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { cn } from 'cn';

import type { Answer, Link as AnswerLink, Row } from '../data/answer';

const TONE = { warning: 'bg-warning', danger: 'bg-destructive' } as const;

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-lg border bg-card">
      {rows.map((row, i) => {
        const body = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'mt-1.5 size-2 shrink-0 rounded-full bg-primary/40',
                row.tone && TONE[row.tone],
              )}
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{row.primary}</span>
              <span className="block truncate text-xs text-muted-foreground">{row.secondary}</span>
            </span>
          </>
        );
        const base = 'flex min-h-10 gap-2.5 px-3 py-2';
        return (
          <li key={`${row.primary}-${i}`}>
            {row.href ? (
              <Link href={row.href} className={cn(base, 'hover:bg-accent focus-visible:bg-accent')}>
                {body}
              </Link>
            ) : (
              <div className={base}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function More({ link }: { link?: AnswerLink }) {
  if (!link) return null;
  return (
    <Link
      href={link.href}
      className="inline-flex min-h-10 items-center gap-1 self-start text-sm font-medium text-primary hover:underline"
    >
      {link.label} <ArrowRight className="size-3.5" aria-hidden="true" />
    </Link>
  );
}

/** One of Molly's answers. Everything shown is data read from the practice's records. */
export function AnswerView({ answer }: { answer: Answer }) {
  if (answer.kind === 'text') return <p className="text-sm">{answer.text}</p>;
  if (answer.kind === 'stat') {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          {answer.title}, {answer.detail}
        </p>
        <p className="text-3xl font-semibold tabular-nums">{answer.value}</p>
        {answer.note ? <p className="text-xs text-muted-foreground">{answer.note}</p> : null}
        <More link={answer.link} />
      </div>
    );
  }
  if (answer.kind === 'rows') {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{answer.title}</p>
        {answer.rows.length > 0 ? (
          <Rows rows={answer.rows} />
        ) : (
          <p className="text-sm text-muted-foreground">{answer.empty}</p>
        )}
        <More link={answer.link} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">{answer.title}</p>
      {answer.alerts.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="Allergies">
          {answer.alerts.map((alert) => (
            <li
              key={alert}
              className="rounded-full bg-destructive-soft px-2 py-0.5 text-xs font-medium text-destructive"
            >
              {alert}
            </li>
          ))}
        </ul>
      ) : null}
      {answer.facts.length > 0 ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {answer.facts.map((fact) => (
            <div key={fact.label} className="contents">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="min-w-0 truncate">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {answer.rows.length > 0 ? <Rows rows={answer.rows} /> : null}
      {answer.note ? <p className="text-sm text-muted-foreground">{answer.note}</p> : null}
      <More link={answer.link} />
    </div>
  );
}
