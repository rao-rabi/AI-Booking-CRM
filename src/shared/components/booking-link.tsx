'use client';

import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';

import { cn } from 'cn';

import { Button } from './ui/button';

type Props = { url: string; className?: string };

/** The practice's public booking address, ready to copy or open. */
export function BookingLink({ url, className }: Props) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      // Clipboard access can be blocked by the browser; the address stays visible to copy by hand.
      setStatus('failed');
    }
  };

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <output
          aria-label="Booking link"
          className="min-w-0 flex-1 truncate rounded-md border bg-background px-3 py-2.5 font-mono text-sm select-all"
        >
          {url}
        </output>
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="h-10 flex-1" onClick={copy}>
            {status === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {status === 'copied' ? 'Copied' : 'Copy link'}
          </Button>
          <Button asChild variant="outline" className="h-10 flex-1">
            <a href={url} target="_blank" rel="noreferrer">
              <ExternalLink aria-hidden="true" /> Open
            </a>
          </Button>
        </div>
      </div>
      <p role="status" className="text-xs text-destructive empty:hidden">
        {status === 'failed' ? 'Copying was blocked. Select the address and copy it.' : null}
      </p>
    </div>
  );
}
