import { ukDate } from '@/shared/lib/time/format';
import { localDate } from '@/shared/lib/time/zoned';

import type { OwnAccessRequest } from '../data/access-request-repo';
import { ApprovalSteps, type ApprovalStep } from './approval-steps';
import { FirstSteps } from './first-steps';
import { StatusRefresher } from './status-refresher';
import { WaitingHero } from './waiting-hero';
import { WhileYouWait } from './while-you-wait';

const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

function stepsFor(request: OwnAccessRequest): ApprovalStep[] {
  const rejected = request.status === 'rejected';
  return [
    {
      title: 'Account created',
      detail: ukDate(localDate(request.createdAt, 'Europe/London')),
      state: 'done',
    },
    { title: 'Email confirmed', detail: 'You’re signed in', state: 'done' },
    rejected
      ? { title: 'Not approved', detail: 'See the note above', state: 'stopped' }
      : { title: 'Being reviewed', detail: 'A person checks every practice', state: 'current' },
    { title: 'Ready to go', detail: 'This page opens your practice', state: 'next' },
  ];
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-3xl border bg-card p-5 sm:p-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Where a request for a practice stands, and something useful to do meanwhile. */
export function WaitingRoom({ request }: { request: OwnAccessRequest }) {
  if (request.status === 'rejected') {
    return (
      <>
        <WaitingHero
          eyebrow="Request reviewed"
          pose="think"
          title={`We couldn’t approve ${request.practiceName} yet`}
        >
          <p>{request.decisionNote ?? 'Our team will be in touch to explain.'}</p>
        </WaitingHero>
        <Card title="Your request">
          <ApprovalSteps steps={stepsFor(request)} />
        </Card>
      </>
    );
  }
  return (
    <>
      <StatusRefresher />
      <WaitingHero
        eyebrow="Request received"
        pose="sleep"
        title={`Thanks, ${firstName(request.fullName)}. ${request.practiceName} is in the queue.`}
      >
        <p>
          We review every new practice by hand. This page checks for you, so you can leave it open:
          the moment you’re approved, it opens your practice.
        </p>
      </WaitingHero>
      <Card title="Where your request is">
        <ApprovalSteps steps={stepsFor(request)} />
      </Card>
      <Card title="Once you’re in, you’ll set up">
        <FirstSteps />
      </Card>
      <Card title="While you wait">
        <WhileYouWait />
      </Card>
    </>
  );
}
