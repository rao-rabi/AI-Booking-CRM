'use client';

import { Check, Loader2, X } from 'lucide-react';
import { useState, useTransition } from 'react';

import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Button } from '@/shared/components/ui/button';

import { approveRequestAction } from '../api/decide-actions';
import { RejectForm } from './reject-form';

export type RequestView = {
  id: string;
  fullName: string;
  practiceName: string;
  email: string;
  askedAt: string;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** One practice waiting for a decision. Approving creates it with the applicant as owner. */
export function RequestCard({ request }: { request: RequestView }) {
  const [pending, start] = useTransition();
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const approve = () =>
    start(async () => {
      const result = await approveRequestAction({ requestId: request.id });
      setError(result.ok ? null : result.message);
    });
  return (
    <li className="flex animate-rise flex-col gap-4 rounded-2xl border bg-card p-4 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-12">
            <AvatarFallback className="bg-accent font-semibold text-primary">
              {initials(request.practiceName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-semibold">{request.practiceName}</p>
            <p className="truncate text-sm text-muted-foreground">
              {request.fullName} · {request.email}
            </p>
            <p className="text-xs text-muted-foreground">Asked {request.askedAt}</p>
          </div>
        </div>
        {rejecting ? null : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-10 flex-1 gap-1.5 sm:flex-none"
              onClick={() => setRejecting(true)}
              disabled={pending}
            >
              <X className="size-4" aria-hidden="true" /> Turn down
            </Button>
            <Button
              className="h-10 flex-1 gap-1.5 sm:flex-none"
              onClick={approve}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="size-4" aria-hidden="true" />
              )}
              {pending ? 'Approving…' : 'Approve practice'}
            </Button>
          </div>
        )}
      </div>
      {rejecting ? (
        <RejectForm requestId={request.id} onCancel={() => setRejecting(false)} />
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
}
